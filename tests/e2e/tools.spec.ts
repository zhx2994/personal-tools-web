import { expect, test } from '@playwright/test'

async function openTool(page: import('@playwright/test').Page, tool: string) {
  if (await page.getByLabel('选择工具').isVisible()) {
    await page.getByLabel('选择工具').selectOption(tool)
  } else {
    const labels: Record<string, string> = {
      json: 'JSON',
      base64: 'Base64',
      url: 'URL',
      timestamp: '时间戳',
    }
    await page.getByRole('button', { name: `打开 ${labels[tool]}` }).click()
  }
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
