import { expect, test } from '@playwright/test'

test('formats JSON and switches tools without reloading', async ({ page }) => {
  await page.goto('/#/json')
  await page.getByLabel('JSON 输入').fill('{"ok":true}')
  await page.getByRole('button', { name: '执行格式化' }).click()
  await expect(page.getByLabel('JSON 输出')).toHaveValue('{\n  "ok": true\n}')
  if (await page.getByLabel('选择工具').isVisible()) {
    await page.getByLabel('选择工具').selectOption('base64')
  } else {
    await page.getByRole('button', { name: /打开 Base64/ }).click()
  }
  await expect(page).toHaveURL(/#\/base64$/)
  await expect(page.getByRole('heading', { name: 'Base64' })).toBeVisible()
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

test('fits the mobile viewport without horizontal overflow', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.startsWith('mobile'), 'mobile-only viewport assertion')
  await page.goto('/#/timestamp')
  const widths = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }))
  expect(widths.content).toBeLessThanOrEqual(widths.viewport)
  await expect(page.getByLabel('选择工具')).toBeVisible()
})
