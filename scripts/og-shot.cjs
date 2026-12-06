const { chromium } = require('/workspace/.tools/pw/node_modules/playwright-core')
const { spawn } = require('child_process')
const fs = require('fs')

const PORT = 4179
const NODE_BIN = '/workspace/.tools/node-v22.14.0-linux-x64/bin'
const server = spawn(
  `${NODE_BIN}/npm`,
  ['run', 'preview', '--', '--port', String(PORT), '--host', '127.0.0.1'],
  {
    cwd: process.cwd(),
    env: { ...process.env, PATH: `${NODE_BIN}:${process.env.PATH}` },
    stdio: 'ignore',
  },
)
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

;(async () => {
  for (let i = 0; i < 60; i += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/_og.html`)
      if (res.ok) break
    } catch {
      /* retry */
    }
    await sleep(400)
  }
  const browser = await chromium.launch({
    executablePath:
      '/workspace/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars', '--force-color-profile=srgb'],
  })
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  })
  await page.goto(`http://127.0.0.1:${PORT}/_og.html`, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  await sleep(600)
  await page.screenshot({ path: 'public/og-cover.png' })
  await browser.close()
  console.log('og-cover.png bytes', fs.statSync('public/og-cover.png').size)
  server.kill('SIGTERM')
})().catch((error) => {
  console.error(error)
  server.kill('SIGTERM')
  process.exit(1)
})
