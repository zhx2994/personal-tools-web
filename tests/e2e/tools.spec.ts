import { expect, test } from '@playwright/test'

async function openTool(page: import('@playwright/test').Page, tool: string) {
  const toolSelect = page.getByLabel('选择工具')
  if (await toolSelect.isVisible()) {
    await toolSelect.selectOption(tool)
    await expect(toolSelect).toHaveValue(tool)
  } else {
    const labels: Record<string, string> = {
      json: 'JSON',
      base64: 'Base64',
      url: 'URL',
      'url-params': 'URL 参数 ↔ JSON',
      timestamp: '时间戳',
    }
    const toolButton = page.getByRole('button', { name: `打开 ${labels[tool]}`, exact: true })
    await toolButton.click()
    await expect(toolButton).toHaveAttribute('aria-current', 'page')
  }
  await expect(page).toHaveURL(new RegExp(`#/${tool}$`))
}

test('formats JSON and opens all tools without reloading', async ({ page }) => {
  await page.goto('/#/json')
  await page.evaluate(() => {
    document.documentElement.dataset.navigationSentinel = 'same-document'
  })
  await page.getByLabel('JSON 输入').fill('{"ok":true}')
  await page.getByRole('button', { name: '执行格式化' }).click()
  await expect(page.getByLabel('JSON 输出')).toHaveValue('{\n  "ok": true\n}')

  const tools = [
    ['base64', 'Base64'],
    ['url', 'URL 组件'],
    ['url-params', 'URL 参数 ↔ JSON'],
    ['timestamp', '时间戳'],
    ['json', 'JSON'],
  ] as const
  for (const [tool, heading] of tools) {
    await openTool(page, tool)
    await expect(page).toHaveURL(new RegExp(`#/${tool}$`))
    await expect(page.getByRole('heading', { name: heading })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.dataset.navigationSentinel)).toBe(
      'same-document',
    )
  }
})

test('restores the active route and independent drafts after reload', async ({ page }) => {
  await page.goto('/#/json')
  await page.getByLabel('JSON 输入').fill('{"draft":"json"}')
  await openTool(page, 'base64')
  await page.getByLabel('文本输入').fill('base64 draft')
  await openTool(page, 'url')
  await page.getByLabel('文本输入').fill('url draft')
  await openTool(page, 'url-params')
  await page.getByLabel('URL 参数输入').fill('url params draft')
  await openTool(page, 'timestamp')
  await page.getByLabel('时间戳输入').fill('1704067200')

  await page.reload()
  await expect(page).toHaveURL(/#\/timestamp$/)
  await expect(page.getByLabel('时间戳输入')).toHaveValue('1704067200')
  await openTool(page, 'json')
  await expect(page.getByLabel('JSON 输入')).toHaveValue('{"draft":"json"}')
  await openTool(page, 'base64')
  await expect(page.getByLabel('文本输入')).toHaveValue('base64 draft')
  await openTool(page, 'url')
  await expect(page.getByLabel('文本输入')).toHaveValue('url draft')
  await openTool(page, 'url-params')
  await expect(page.getByLabel('URL 参数输入')).toHaveValue('url params draft')
})

test('converts URL parameters and JSON in both directions', async ({ page }) => {
  await page.goto('/#/url-params')
  await page.getByLabel('URL 参数输入').fill('?name=%E5%B7%A5%E5%85%B7+%E7%AE%B1&tag=a&tag=b')
  await page.getByRole('button', { name: '转换为 JSON' }).click()
  await expect(page.getByLabel('JSON 输出')).toHaveValue(
    '{\n  "name": "工具 箱",\n  "tag": [\n    "a",\n    "b"\n  ]\n}',
  )

  await page.getByRole('button', { name: 'JSON 转 URL 参数' }).click()
  await page.getByLabel('JSON 输入').fill('{"name":"工具 箱","tag":["a","b"],"enabled":true}')
  await page.getByRole('button', { name: '转换为 URL 参数' }).click()
  await expect(page.getByLabel('URL 参数输出')).toHaveValue(
    'name=%E5%B7%A5%E5%85%B7+%E7%AE%B1&tag=a&tag=b&enabled=true',
  )
})

test('keeps sensitive input out of requests and the URL', async ({ page }) => {
  const marker = 'private-marker-7f31'
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  await page.goto('/#/json')
  await page.getByLabel('JSON 输入').fill(`{"value":"${marker}"}`)
  await page.getByRole('button', { name: '执行格式化' }).click()
  expect(page.url()).not.toContain(marker)
  expect(requests.some((url) => url.includes(marker))).toBe(false)

  await page.goto('/#/url-params')
  await page.getByLabel('URL 参数输入').fill(`value=${marker}`)
  await page.getByRole('button', { name: '转换为 JSON' }).click()
  expect(page.url()).not.toContain(marker)
  expect(requests.some((url) => url.includes(marker))).toBe(false)
})

test('switches the timestamp display to the local time zone without crashing', async ({ page }) => {
  await page.goto('/#/timestamp')
  await page.getByLabel('显示时区').selectOption('local')
  await expect(page.getByText(/当前时间：/)).toContainText('时区：本地')
  await expect(page.getByRole('heading', { name: '时间戳' })).toBeVisible()
  await expect(page.getByRole('heading', { name: '当前工具遇到问题' })).toHaveCount(0)
})

test('fits desktop and mobile viewports without horizontal overflow', async ({ page }, testInfo) => {
  await page.goto('/#/json')
  await page.getByLabel('JSON 输入').fill(`{"long":"${'private-long-value-'.repeat(300)}"}`)
  await page.getByRole('button', { name: '执行格式化' }).click()
  const widths = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }))
  expect(widths.content).toBeLessThanOrEqual(widths.viewport)

  await openTool(page, 'url-params')
  await page.getByLabel('URL 参数输入').fill(`value=${'private-long-value-'.repeat(300)}`)
  await page.getByRole('button', { name: '转换为 JSON' }).click()
  const urlParamsWidths = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }))
  expect(urlParamsWidths.content).toBeLessThanOrEqual(urlParamsWidths.viewport)

  if (testInfo.project.name.startsWith('mobile')) {
    await expect(page.getByLabel('选择工具')).toBeVisible()
    const clearButton = page.getByRole('button', { name: '清除本地数据' })
    await expect(clearButton).toBeVisible()
    const box = await clearButton.boundingBox()
    expect(box?.width).toBeGreaterThanOrEqual(44)
    expect(box?.height).toBeGreaterThanOrEqual(44)
  } else {
    await expect(page.getByRole('navigation', { name: '工具导航' })).toBeVisible()
  }
})
