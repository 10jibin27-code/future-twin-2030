const { chromium } = require('/workspace/.tools/pw/node_modules/playwright-core')
const { spawn } = require('child_process')
const fs = require('fs')
const path = require('path')

const PORT = 4178
const BASE = `http://127.0.0.1:${PORT}`
const OUT = path.resolve(__dirname, '../screenshots')
fs.mkdirSync(OUT, { recursive: true })

const NODE_BIN = '/workspace/.tools/node-v22.14.0-linux-x64/bin'
const CHROME = '/workspace/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function waitForServer(url, timeout = 30000) {
  const started = Date.now()
  while (Date.now() - started < timeout) {
    try {
      const res = await fetch(url)
      if (res.ok) return
    } catch {
      /* retry */
    }
    await sleep(400)
  }
  throw new Error('preview server did not start')
}

async function pngSize(file) {
  const buf = fs.readFileSync(file)
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
}

async function runFlow(browser, label, viewport, isMobile) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    locale: 'ko-KR',
    isMobile,
    hasTouch: isMobile,
    acceptDownloads: true,
  })
  const page = await context.newPage()
  page.setDefaultTimeout(12000)
  const errors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(0, 300))
  })
  page.on('pageerror', (error) => errors.push(`PAGEERROR ${error.message.slice(0, 300)}`))

  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
  await page.screenshot({ path: `${OUT}/${label}-01-home.png` })

  await page.getByRole('link', { name: '미래의 나 만나기' }).click()
  await page.waitForURL(/\/start/)
  await sleep(600)
  await page.screenshot({ path: `${OUT}/${label}-02-start-q1.png` })

  const answers = [
    '29~31세',
    '기획·마케팅',
    '300~350만 원',
    '70~120만 원',
    '3,000~7,000만 원',
    '매일 루틴으로',
    '없다',
    '성장',
  ]

  for (let i = 0; i < answers.length; i += 1) {
    const target = page.getByRole('button', { name: answers[i], exact: false }).first()
    await target.click()
    await sleep(420)
    if (i === 0) await page.screenshot({ path: `${OUT}/${label}-02b-start-q2.png` })
    if (i === 4) await page.screenshot({ path: `${OUT}/${label}-03-start-q5.png` })
  }

  await page.screenshot({ path: `${OUT}/${label}-04-start-last.png` })
  await page.getByRole('button', { name: /미래의 나 만나기/ }).click()
  await page.waitForURL(/\/result/, { timeout: 20000 })
  await page.waitForTimeout(1400)

  await page.screenshot({ path: `${OUT}/${label}-05-result-top.png` })

  await page.getByRole('button', { name: '2035', exact: true }).click()
  await sleep(500)
  await page.screenshot({ path: `${OUT}/${label}-05b-result-2035.png` })
  await page.getByRole('button', { name: '2030', exact: true }).click()
  await sleep(300)

  // AI 직무 섹션
  const aiHeading = page.getByText('내 일은 이렇게 바뀌어요')
  await aiHeading.scrollIntoViewIfNeeded()
  await sleep(400)
  await page.screenshot({ path: `${OUT}/${label}-06-result-ai.png` })

  // Q&A
  const chat = page.getByText('미래의 나에게 직접 물어보기')
  await chat.scrollIntoViewIfNeeded()
  await sleep(400)
  await page.getByRole('button', { name: '지금 뭘 제일 먼저 바꿔야 해?' }).click()
  await sleep(1100)
  await page.screenshot({ path: `${OUT}/${label}-07-result-chat.png` })

  // 공유 카드
  await page.getByText('내 2030 카드 저장하기').scrollIntoViewIfNeeded()
  await sleep(300)
  await page.screenshot({ path: `${OUT}/${label}-08-result-share.png` })

  const downloadPromise = page.waitForEvent('download', { timeout: 20000 })
  await page.getByRole('button', { name: /9:16 카드 저장/ }).click()
  const download = await downloadPromise
  const cardPath = `${OUT}/${label}-09-card-9x16.png`
  await download.saveAs(cardPath)
  await sleep(600)

  // 1:1 카드
  const downloadPromise2 = page.waitForEvent('download', { timeout: 20000 })
  await page.getByRole('button', { name: /1:1 카드 저장/ }).click()
  const download2 = await downloadPromise2
  const cardPath2 = `${OUT}/${label}-10-card-1x1.png`
  await download2.saveAs(cardPath2)

  await page.goto(`${BASE}/result?${new URL(page.url()).searchParams.toString()}`, {
    waitUntil: 'networkidle',
  })
  await page.waitForTimeout(600)
  await page.screenshot({ path: `${OUT}/${label}-11-result-full.png`, fullPage: true })

  const sizes = {
    story: await pngSize(cardPath),
    square: await pngSize(cardPath2),
  }

  // 부채·저소득 엣지 케이스
  await page.goto(
    `${BASE}/result?a=27&j=J4&n=225&s=15&w=-1000&u=10&p=0&c=0&v=stable`,
    { waitUntil: 'networkidle' },
  )
  await page.waitForTimeout(700)
  await page.screenshot({ path: `${OUT}/${label}-12-result-debt.png` })

  // 입력 수정 프리필
  await page.goto(
    `${BASE}/result?a=30&j=J2&n=325&s=95&w=5000&u=75&p=0&c=0&v=growth`,
    { waitUntil: 'networkidle' },
  )
  await page.getByRole('link', { name: '입력 수정' }).click()
  await page.waitForURL(/\/start/)
  await sleep(500)
  await page.screenshot({ path: `${OUT}/${label}-13-start-prefill.png` })
  const prefilled = await page
    .getByRole('button', { name: '29~31세', exact: false })
    .getAttribute('aria-pressed')

  await context.close()
  return { errors, sizes, prefilled }
}

;(async () => {
  const server = spawn(`${NODE_BIN}/npm`, ['run', 'preview', '--', '--port', String(PORT), '--host', '127.0.0.1'], {
    cwd: path.resolve(__dirname, '..'),
    env: { ...process.env, PATH: `${NODE_BIN}:${process.env.PATH}` },
    stdio: 'ignore',
  })

  const report = {}
  try {
    await waitForServer(`${BASE}/`)
    const browser = await chromium.launch({
      executablePath: CHROME,
      args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars', '--force-color-profile=srgb'],
    })

    report.desktop = await runFlow(browser, 'desktop', { width: 1280, height: 800 }, false)
    report.mobile = await runFlow(browser, 'mobile', { width: 390, height: 844 }, true)

    await browser.close()
    console.log(JSON.stringify(report, null, 2))
  } finally {
    server.kill('SIGTERM')
  }
})().catch((error) => {
  console.error('CHECK FAILED', error)
  process.exit(1)
})
