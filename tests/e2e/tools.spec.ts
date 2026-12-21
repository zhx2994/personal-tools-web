import { expect, test } from '@playwright/test'

const TOOL_LABELS: Record<string, string> = {
  json: 'JSON',
  base64: 'Base64',
  url: 'URL 组件',
  'url-params': 'URL 参数 ↔ JSON',
  escape: '字符串转义 / Unicode',
  jwt: 'JWT 解析',
  hash: '哈希 & HMAC',
  diff: '文本对比',
  timestamp: '时间戳',
  cron: 'Cron 表达式',
  uuid: 'UUID & 随机密钥',
}

async function openToolViaPalette(page: import('@playwright/test').Page, tool: string) {
  await page.getByRole('button', { name: '快速切换工具' }).click()
  const dialog = page.getByRole('dialog', { name: '快速切换工具' })
  await expect(dialog).toBeVisible()
  await dialog.getByLabel('搜索工具').fill(TOOL_LABELS[tool])
  await dialog.getByRole('option', { name: new RegExp(TOOL_LABELS[tool]) }).first().click()
  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL(new RegExp(`#/${tool}$`))
}

test('home launcher supports search, category filters, pinning, and recent tools', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: '个人工具箱' })).toBeVisible()

  await page.getByRole('button', { name: /时间日期/ }).click()
  await expect(page.getByRole('button', { name: '打开 时间戳' })).toBeVisible()
  await expect(page.getByRole('button', { name: '打开 JSON' })).toHaveCount(0)

  await page.getByRole('button', { name: /全部/ }).click()
  await page.getByRole('button', { name: '收藏 JSON' }).click()
  await expect(page.getByText('已收藏 · 1')).toBeVisible()

  await page.getByLabel('筛选工具').fill('querystring')
  await expect(page.getByRole('button', { name: '打开 URL 参数 ↔ JSON' })).toBeVisible()
  await page.getByRole('button', { name: '清空搜索' }).click()

  await page.getByRole('button', { name: '打开 JSON' }).click()
  await expect(page).toHaveURL(/#\/json$/)
  await expect(page.getByRole('heading', { name: 'JSON' })).toBeVisible()

  await page.getByRole('button', { name: '返回全部工具' }).click()
  await expect(page).toHaveURL(/#\/$/)
  await expect(page.getByLabel('最近使用').getByRole('button', { name: 'JSON' })).toBeVisible()
})

test('formats JSON and switches across all tools via command palette without reloading', async ({ page }) => {
  await page.goto('/#/json')
  await page.evaluate(() => {
    document.documentElement.dataset.navigationSentinel = 'same-document'
  })
  await page.getByLabel('JSON 输入').fill('{"ok":true}')
  await page.getByRole('button', { name: '格式化' }).click()
  await expect(page.getByLabel('JSON 输出')).toHaveValue('{\n  "ok": true\n}')

  const tools = [
    ['base64', 'Base64'],
    ['url', 'URL 组件'],
    ['url-params', 'URL 参数 ↔ JSON'],
    ['timestamp', '时间戳'],
    ['json', 'JSON'],
  ] as const
  for (const [tool, heading] of tools) {
    await openToolViaPalette(page, tool)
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
  await openToolViaPalette(page, 'base64')
  await page.getByLabel('输入内容').fill('base64 draft')
  await openToolViaPalette(page, 'url')
  await page.getByLabel('输入内容').fill('url draft')
  await openToolViaPalette(page, 'url-params')
  await page.getByLabel('输入内容').fill('url params draft')
  await openToolViaPalette(page, 'timestamp')
  await page.getByLabel('时间戳输入').fill('1704067200')

  await page.reload()
  await expect(page).toHaveURL(/#\/timestamp$/)
  await expect(page.getByLabel('时间戳输入')).toHaveValue('1704067200')
  await openToolViaPalette(page, 'json')
  await expect(page.getByLabel('JSON 输入')).toHaveValue('{"draft":"json"}')
  await openToolViaPalette(page, 'base64')
  await expect(page.getByLabel('输入内容')).toHaveValue('base64 draft')
  await openToolViaPalette(page, 'url')
  await expect(page.getByLabel('输入内容')).toHaveValue('url draft')
  await openToolViaPalette(page, 'url-params')
  await expect(page.getByLabel('输入内容')).toHaveValue('url params draft')
})

test('converts URL parameters and JSON in both directions', async ({ page }) => {
  await page.goto('/#/url-params')
  await page.getByLabel('输入内容').fill('?name=%E5%B7%A5%E5%85%B7+%E7%AE%B1&tag=a&tag=b')
  await page.getByRole('button', { name: 'URL 参数转 JSON' }).click()
  await expect(page.getByLabel('处理结果')).toHaveValue(
    '{\n  "name": "工具 箱",\n  "tag": [\n    "a",\n    "b"\n  ]\n}',
  )

  await page.getByLabel('输入内容').fill('{"name":"工具 箱","tag":["a","b"],"enabled":true}')
  await page.getByRole('button', { name: 'JSON 转 URL 参数' }).click()
  await expect(page.getByLabel('处理结果')).toHaveValue(
    'name=%E5%B7%A5%E5%85%B7+%E7%AE%B1&tag=a&tag=b&enabled=true',
  )
})

test('keeps sensitive input out of requests and the URL', async ({ page }) => {
  const marker = 'private-marker-7f31'
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  await page.goto('/#/json')
  await page.getByLabel('JSON 输入').fill(`{"value":"${marker}"}`)
  await page.getByRole('button', { name: '格式化' }).click()
  expect(page.url()).not.toContain(marker)
  expect(requests.some((url) => url.includes(marker))).toBe(false)

  await page.goto('/#/url-params')
  await page.getByLabel('输入内容').fill(`value=${marker}`)
  await page.getByRole('button', { name: 'URL 参数转 JSON' }).click()
  expect(page.url()).not.toContain(marker)
  expect(requests.some((url) => url.includes(marker))).toBe(false)
})

test('pastes first and runs JSON, Base64 and URL actions directly', async ({ page, context }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/#/base64')
  await page.evaluate(() => navigator.clipboard.writeText('5L2g5aW9'))
  await page.getByLabel('输入内容').click()
  await page.getByLabel('输入内容').press('ControlOrMeta+V')
  await expect(page.getByLabel('输入内容')).toHaveValue('5L2g5aW9')
  await page.getByRole('button', { name: '解码', exact: true }).click()
  await expect(page.getByLabel('处理结果')).toHaveValue('你好')
  await expect(page.getByLabel('输入内容')).toHaveValue('5L2g5aW9')
  await page.getByRole('button', { name: '复制结果' }).click()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('你好')
  await page.getByLabel('输入内容').fill('工具')
  await page.getByLabel('输入内容').press('ControlOrMeta+Enter')
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page.getByLabel('处理结果')).toHaveValue('')
  await page.getByRole('button', { name: '编码', exact: true }).click()
  await expect(page.getByLabel('处理结果')).toHaveValue('5bel5YW3')

  await openToolViaPalette(page, 'url')
  await page.getByLabel('输入内容').fill('a%20b')
  await page.getByRole('button', { name: '解码', exact: true }).click()
  await expect(page.getByLabel('处理结果')).toHaveValue('a b')

  await openToolViaPalette(page, 'json')
  await page.getByLabel('JSON 输入').fill(' { "ok": true } ')
  await page.getByRole('button', { name: '压缩', exact: true }).click()
  await expect(page.getByLabel('JSON 输出')).toHaveValue('{"ok":true}')
  await page.getByRole('button', { name: '校验', exact: true }).click()
  await expect(page.getByLabel('JSON 输出')).toHaveValue('JSON 有效')
  expect(errors).toEqual([])
})

test('switches the timestamp display to the local time zone without crashing', async ({ page }) => {
  await page.goto('/#/timestamp')
  await page.getByLabel('显示时区').selectOption('local')
  await expect(page.getByText(/当前时间：/)).toContainText('时区：本地')
  await expect(page.getByRole('heading', { name: '时间戳' })).toBeVisible()
  await expect(page.getByRole('heading', { name: '当前工具遇到问题' })).toHaveCount(0)
})

test('fits desktop and mobile viewports without horizontal overflow and meets touch targets', async ({ page }) => {
  await page.goto('/')
  const homeWidths = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }))
  expect(homeWidths.content).toBeLessThanOrEqual(homeWidths.viewport)

  await page.goto('/#/json')
  await page.getByLabel('JSON 输入').fill(`{"long":"${'private-long-value-'.repeat(300)}"}`)
  await page.getByRole('button', { name: '格式化' }).click()
  const widths = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }))
  expect(widths.content).toBeLessThanOrEqual(widths.viewport)

  await openToolViaPalette(page, 'url-params')
  await page.getByLabel('输入内容').fill(`value=${'private-long-value-'.repeat(300)}`)
  await page.getByRole('button', { name: 'URL 参数转 JSON' }).click()
  const urlParamsWidths = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }))
  expect(urlParamsWidths.content).toBeLessThanOrEqual(urlParamsWidths.viewport)

  const clearButton = page.getByRole('button', { name: '清除本地数据' })
  await expect(clearButton).toBeVisible()
  const box = await clearButton.boundingBox()
  expect(box?.width).toBeGreaterThanOrEqual(44)
  expect(box?.height).toBeGreaterThanOrEqual(44)
})

test('uses full-width focused workspace across tablet and desktop viewports', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 })
  await page.goto('/#/json')

  const workspaceWidth = await page.locator('.workspace').evaluate((element) => element.getBoundingClientRect().width)
  expect(workspaceWidth).toBe(768)
  const formatButton = page.getByRole('button', { name: '格式化', exact: true })
  await expect(formatButton).toBeVisible()
  expect(await formatButton.evaluate((element) => element.scrollHeight <= element.clientHeight)).toBe(true)

  await page.setViewportSize({ width: 1280, height: 800 })
  const desktopWorkspaceWidth = await page
    .locator('.workspace')
    .evaluate((element) => element.getBoundingClientRect().width)
  expect(desktopWorkspaceWidth).toBe(1280)
})

test('resizes and focuses the shared text workspace', async ({ page }, testInfo) => {
  await page.goto('/#/json')
  await page.getByLabel('JSON 输入').fill('{"items":[1,2,3],"nested":{"ok":true}}')
  await page.getByRole('button', { name: '格式化' }).click()

  for (const control of [
    page.getByRole('button', { name: '放大输入面板' }),
    page.getByRole('button', { name: '复制结果' }),
  ]) {
    const controlBox = await control.boundingBox()
    expect(controlBox).not.toBeNull()
    expect(controlBox!.width).toBeGreaterThanOrEqual(44)
    expect(controlBox!.height).toBeGreaterThanOrEqual(44)
  }

  const separator = page.getByRole('separator', { name: '调整输入和输出宽度' })
  if (testInfo.project.name.startsWith('mobile')) {
    await expect(separator).toBeHidden()
    const inputBox = await page.getByLabel('JSON 输入').boundingBox()
    const outputBox = await page.getByLabel('JSON 输出').boundingBox()
    expect(inputBox).not.toBeNull()
    expect(outputBox).not.toBeNull()
    expect(outputBox!.y).toBeGreaterThan(inputBox!.y + inputBox!.height)
  } else {
    await expect(separator).toBeVisible()
    await expect(separator).toHaveAttribute('aria-valuenow', '50')
    await separator.focus()
    await separator.press('ArrowRight')
    await expect(separator).toHaveAttribute('aria-valuenow', '52')

    const gridBox = await page.locator('.editor-grid').boundingBox()
    const separatorBox = await separator.boundingBox()
    expect(gridBox).not.toBeNull()
    expect(separatorBox).not.toBeNull()
    await page.mouse.move(
      separatorBox!.x + separatorBox!.width / 2,
      separatorBox!.y + separatorBox!.height / 2,
    )
    await page.mouse.down()
    await page.mouse.move(gridBox!.x + gridBox!.width * 0.7, gridBox!.y + gridBox!.height / 2)
    await page.mouse.up()
    await expect(separator).toHaveAttribute('aria-valuenow', '70')
    await separator.dblclick()
    await expect(separator).toHaveAttribute('aria-valuenow', '50')
  }

  await page.getByRole('button', { name: '放大输入面板' }).click()
  await expect(page.getByLabel('JSON 输入')).toHaveValue('{"items":[1,2,3],"nested":{"ok":true}}')
  await expect(page.getByLabel('JSON 输出')).toHaveCount(0)
  await page.getByRole('button', { name: '恢复输入面板双栏视图' }).click()
  await expect(page.getByLabel('JSON 输出')).toHaveValue(
    '{\n  "items": [\n    1,\n    2,\n    3\n  ],\n  "nested": {\n    "ok": true\n  }\n}',
  )
})

test('runs escape, JWT, hash, UUID, diff, and cron tools locally without overflow', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))

  await page.goto('/#/escape')
  await page.getByLabel('输入内容').fill('"{\\"name\\":\\"\\u5de5\\u5177\\"}"')
  await page.getByRole('button', { name: '反转义' }).click()
  await expect(page.getByLabel('处理结果')).toHaveValue('{"name":"工具"}')

  await page.goto('/#/jwt')
  await page.getByRole('button', { name: '示例' }).click()
  await expect(page.getByText(/有效期内/)).toBeVisible()
  await expect(page.getByLabel('JWT Payload JSON')).toContainText('个人工具箱示例')

  await page.goto('/#/hash')
  await page.getByLabel('待计算文本').fill('abc')
  await expect(page.getByText('900150983cd24fb0d6963f7d28e17f72')).toBeVisible()
  await page.getByLabel('期望哈希比对').fill('900150983cd24fb0d6963f7d28e17f72')
  await expect(page.getByRole('status')).toContainText('校验通过：与 MD5')

  await page.goto('/#/uuid')
  await expect(page.getByText('共 5 条')).toBeVisible()
  await page.getByRole('button', { name: 'API 密钥' }).click()
  await expect(page.getByLabel('密钥前缀')).toHaveValue('sk_')

  await page.goto('/#/diff')
  await page.getByRole('button', { name: '示例' }).click()
  await expect(page.getByText(/\+3 新增/)).toBeVisible()
  const diffWidths = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }))
  expect(diffWidths.content).toBeLessThanOrEqual(diffWidths.viewport)

  await page.goto('/#/cron')
  await page.getByRole('button', { name: /每天 02:00/ }).click()
  await expect(page.getByRole('heading', { name: '未来 10 次执行时间' })).toBeVisible()
  const cronWidths = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }))
  expect(cronWidths.content).toBeLessThanOrEqual(cronWidths.viewport)

  expect(errors).toEqual([])
})
