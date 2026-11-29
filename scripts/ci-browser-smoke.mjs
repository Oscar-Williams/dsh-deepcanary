import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

export async function browserSmoke(page, expectedVersion, options = {}) {
  if (options.freshProfile !== false) {
    const welcome = page.getByRole('dialog', { name: /Preview Notice|预览版说明/i })
    if (await welcome.isVisible({ timeout: 5000 }).catch(() => false)) {
      await welcome.getByRole('button', { name: /^(继续|continue)$/i }).click()
      await welcome.waitFor({ state: 'hidden', timeout: 15000 })
    }
    const credential = page.getByRole('dialog', { name: /Get started|开始使用/i })
    if (await credential.isVisible({ timeout: 5000 }).catch(() => false)) {
      await credential.getByRole('button', { name: /^(Close|关闭)$/i }).click()
      await credential.waitFor({ state: 'hidden', timeout: 15000 })
    }
    const apiKey = page.getByRole('dialog', { name: /Add an API key to get started|添加一个 API key 开始使用/i })
    if (await apiKey.isVisible({ timeout: 3000 }).catch(() => false)) {
      await apiKey.getByRole('button', { name: /Configure later|稍后配置/i }).click()
      await apiKey.waitFor({ state: 'hidden', timeout: 15000 })
    }
  }

  const health = await page.request.get(new URL('/api/dsh-deepcanary/health', page.url()).href)
  const healthJson = await health.json()
  if (health.status() !== 200 || healthJson.plugin.version !== expectedVersion) {
    throw new Error(`authenticated runtime identity mismatch: ${JSON.stringify(healthJson)}`)
  }
  const stateResp = await page.request.get(new URL('/api/dsh-deepcanary/state', page.url()).href)
  const stateJson = await stateResp.json()
  if (stateResp.status() !== 200 || stateJson.schemaVersion !== 4) {
    throw new Error(`state endpoint protocol mismatch: ${stateResp.status()}`)
  }
  const legacy = await page.request.get(new URL('/dsh-deepcanary/health', page.url()).href)
  if (legacy.status() === 200 && legacy.headers()['content-type']?.includes('application/json')) {
    throw new Error('legacy unauthenticated API exposed')
  }

  // Test lightweight quick-peek drawer trigger + Escape + focus return
  const trigger = page.locator('[data-deepcanary-trigger]')
  const drawer = page.locator('[data-deepcanary-panel]')
  await trigger.waitFor({ state: 'visible', timeout: 30000 })
  await trigger.click()
  await drawer.waitFor({ state: 'visible', timeout: 10000 })
  if (await drawer.getAttribute('role') !== 'dialog') throw new Error('drawer dialog role missing')
  if (await drawer.getByRole('status').count() !== 1) throw new Error('status live region missing')

  await page.keyboard.press('Escape')
  await drawer.waitFor({ state: 'hidden', timeout: 5000 })
  await page.waitForFunction(() => document.activeElement === document.querySelector('[data-deepcanary-trigger]'))

  // Open full native main panel from drawer action
  await trigger.click()
  await drawer.waitFor({ state: 'visible', timeout: 10000 })
  await drawer.getByRole('button', { name: /Open Full View|在主面板打开/i }).click()
  const mainPanel = page.locator('[data-deepcanary-workspace="main"]')
  await mainPanel.waitFor({ state: 'visible', timeout: 10000 })
  if (await mainPanel.getByRole('heading', { name: 'DeepCanary', exact: true }).count() !== 1) {
    throw new Error('native main panel title missing')
  }

  const originalViewport = page.viewportSize() ?? await page.evaluate(() => ({ width: innerWidth, height: innerHeight }))
  try {
    await page.setViewportSize({ width: 360, height: 640 })
    await page.waitForTimeout(200)
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) {
      throw new Error('narrow viewport overflow')
    }
    await page.emulateMedia({ forcedColors: 'active' })
    await page.screenshot({ path: options.screenshotPath ?? 'output/playwright/ci-host-forced-colors.png', animations: 'disabled' })
    return { plugin: expectedVersion, protocol: stateJson.schemaVersion, nativeMainPanel: true, quickPeekDrawer: true, focusReturn: true, narrowSafe: true, forcedColors: true }
  } finally {
    await page.emulateMedia({ forcedColors: null })
    await page.setViewportSize(originalViewport)
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
  const options = { freshProfile: !process.argv.includes('--existing-profile') }
  const screenshot = process.argv.find(value => value.startsWith('--screenshot='))
  if (screenshot) options.screenshotPath = screenshot.slice('--screenshot='.length)
  process.stdout.write(`async page => (${browserSmoke.toString()})(page, ${JSON.stringify(manifest.version)}, ${JSON.stringify(options)})\n`)
}
