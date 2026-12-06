import { formatMan } from './format'
import type { Persona } from './personas'
import type { Simulation } from './types'

export type CardRatio = 'story' | 'square'

const W = 1080
const H: Record<CardRatio, number> = { story: 1920, square: 1080 }

let fontsPromise: Promise<void> | null = null

export function ensureCardFonts(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return Promise.resolve()
  if (fontsPromise) return fontsPromise
  fontsPromise = (async () => {
    const loads = ['400 40px Pretendard', '700 40px Pretendard', '900 40px Pretendard'].map(
      (font) => document.fonts.load(font).catch(() => [] as FontFace[]),
    )
    try {
      await Promise.all(loads)
      await document.fonts.ready
    } catch {
      /* 시스템 폰트로 계속 */
    }
  })()
  return fontsPromise
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  size: number,
  minSize: number,
  weight = 900,
): number {
  let current = size
  while (current > minSize) {
    ctx.font = `${weight} ${current}px Pretendard`
    if (ctx.measureText(text).width <= maxWidth) break
    current -= 4
  }
  return current
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const next = line ? `${line} ${word}` : word
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = next
    }
  }
  if (line) lines.push(line)
  return lines
}

function background(ctx: CanvasRenderingContext2D, ratio: CardRatio) {
  const h = H[ratio]
  const base = ctx.createLinearGradient(0, 0, W, h)
  base.addColorStop(0, '#07080f')
  base.addColorStop(0.55, '#0b0e1c')
  base.addColorStop(1, '#090a13')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, W, h)

  const glow = (x: number, y: number, r: number, color: string, alpha: number) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.globalAlpha = alpha
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, h)
    ctx.globalAlpha = 1
  }
  glow(W * 0.15, h * 0.05, W * 0.85, '#6ef3ff', 0.22)
  glow(W * 0.9, h * 0.18, W * 0.8, '#9d8bff', 0.26)
  glow(W * 0.5, h * 0.95, W * 0.9, '#ff7ac8', 0.1)

  // 미세 그리드
  ctx.strokeStyle = 'rgba(255,255,255,0.045)'
  ctx.lineWidth = 1
  for (let x = 0; x <= W; x += 90) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, h)
    ctx.stroke()
  }
  for (let y = 0; y <= h; y += 90) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(W, y)
    ctx.stroke()
  }

  // 별
  ctx.fillStyle = 'rgba(255,255,255,0.5)'
  for (let i = 0; i < 46; i += 1) {
    const x = ((i * 197) % W) + (i % 3) * 7
    const y = ((i * 331) % h) + (i % 5) * 3
    ctx.globalAlpha = 0.15 + ((i * 13) % 60) / 100
    ctx.beginPath()
    ctx.arc(x, y, i % 4 === 0 ? 1.8 : 1, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

function brand(ctx: CanvasRenderingContext2D, y: number, color = 'rgba(155,163,189,0.75)') {
  ctx.fillStyle = color
  ctx.font = '700 26px Pretendard'
  ctx.textAlign = 'left'
  if ('letterSpacing' in ctx) {
    ;(ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '5px'
  }
  ctx.fillText('FUTURE TWIN 2030', 84, y)
  if ('letterSpacing' in ctx) {
    ;(ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '0px'
  }
}

export function drawCard(
  ctx: CanvasRenderingContext2D,
  sim: Simulation,
  persona: Persona,
  ratio: CardRatio,
) {
  background(ctx, ratio)
  const at30 = sim.scenarios.A.at2030
  const at35B = sim.scenarios.B.at2030
  const gap = sim.leverageGap2035
  const gold = '#f3f5ff'
  const mist = 'rgba(155,163,189,0.9)'
  const cyan = '#6ef3ff'

  if (ratio === 'story') {
    brand(ctx, 108)
    ctx.textAlign = 'right'
    ctx.fillStyle = mist
    ctx.font = '700 28px Pretendard'
    ctx.fillText(`${sim.input.age + 4}세의 나`, W - 84, 108)
    ctx.textAlign = 'left'

    // 칭호
    ctx.font = '150px Pretendard'
    ctx.fillStyle = gold
    ctx.fillText(persona.emoji, 78, 420)

    const titleSize = fitText(ctx, persona.title, W - 168, 104, 64, 900)
    ctx.font = `900 ${titleSize}px Pretendard`
    ctx.fillStyle = gold
    ctx.fillText(persona.title, 84, 560)

    ctx.font = '400 34px Pretendard'
    ctx.fillStyle = mist
    const lines = wrapLines(ctx, `“${persona.line}”`, W - 168).slice(0, 2)
    lines.forEach((line, i) => ctx.fillText(line, 84, 640 + i * 52))

    // 구분선
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'
    ctx.beginPath()
    ctx.moveTo(84, 770)
    ctx.lineTo(W - 84, 770)
    ctx.stroke()

    // 메인 숫자
    ctx.font = '700 30px Pretendard'
    ctx.fillStyle = mist
    ctx.fillText('2030년 예상 순자산', 84, 850)

    const amount = formatMan(at30.netWorth)
    const amountSize = fitText(ctx, amount, W - 168, 132, 76, 900)
    ctx.font = `900 ${amountSize}px Pretendard`
    ctx.fillStyle = gold
    ctx.fillText(amount, 84, 985)

    ctx.font = '400 30px Pretendard'
    ctx.fillStyle = 'rgba(110,243,255,0.85)'
    ctx.fillText(`지금 돈 가치로 ${formatMan(at30.realNetWorth)}`, 86, 1042)

    // 서브 3칸
    const cards = [
      { label: '연봉', value: formatMan(at30.gross) },
      { label: '월 저축', value: formatMan(at30.save) },
      { label: 'AI 증강', value: `${Math.round(sim.ai.augmentation * 100)}%` },
    ]
    const cw = (W - 168 - 24 * 2) / 3
    cards.forEach((card, i) => {
      const x = 84 + i * (cw + 24)
      roundRect(ctx, x, 1100, cw, 170, 26)
      ctx.fillStyle = 'rgba(255,255,255,0.055)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.1)'
      ctx.stroke()
      ctx.fillStyle = mist
      ctx.font = '700 26px Pretendard'
      ctx.fillText(card.label, x + 28, 1150)
      const vSize = fitText(ctx, card.value, cw - 48, 44, 30, 900)
      ctx.font = `900 ${vSize}px Pretendard`
      ctx.fillStyle = gold
      ctx.fillText(card.value, x + 28, 1222)
    })

    // 2035 티저
    roundRect(ctx, 84, 1330, W - 168, 250, 32)
    const panel = ctx.createLinearGradient(84, 1330, W - 84, 1580)
    panel.addColorStop(0, 'rgba(110,243,255,0.12)')
    panel.addColorStop(1, 'rgba(157,139,255,0.14)')
    ctx.fillStyle = panel
    ctx.fill()
    ctx.strokeStyle = 'rgba(157,139,255,0.35)'
    ctx.stroke()

    ctx.fillStyle = 'rgba(255,255,255,0.55)'
    ctx.font = '700 26px Pretendard'
    ctx.fillText('2035년의 나는 둘로 갈려', 120, 1392)
    ctx.fillStyle = gold
    ctx.font = '900 64px Pretendard'
    ctx.fillText(
      `${gap >= 0 ? '+' : '−'}${formatMan(Math.abs(gap))}`,
      120,
      1478,
    )
    ctx.fillStyle = mist
    ctx.font = '400 27px Pretendard'
    ctx.fillText('AI 레버리지 격차 (가속 − 현재 유지)', 120, 1532)

    // 하단
    ctx.fillStyle = 'rgba(255,255,255,0.82)'
    ctx.font = '700 38px Pretendard'
    ctx.fillText('너의 2030 칭호는?', 84, 1700)

    ctx.fillStyle = cyan
    ctx.font = '900 34px Pretendard'
    ctx.fillText('future.trendtopichub.com', 84, 1762)

    ctx.fillStyle = 'rgba(155,163,189,0.55)'
    ctx.font = '400 22px Pretendard'
    ctx.fillText('재무 조언 아님 · 가정 기반 시뮬레이션 · 2026년 12월 기준', 84, 1830)

    // B 티저 (아주 작게)
    ctx.fillStyle = 'rgba(255,255,255,0.28)'
    ctx.font = '400 22px Pretendard'
    ctx.fillText(
      `같은 조건, AI 가속 시 2030 순자산 ${formatMan(at35B.netWorth)}`,
      84,
      1620,
    )
  } else {
    brand(ctx, 96)

    ctx.textAlign = 'right'
    ctx.fillStyle = mist
    ctx.font = '700 26px Pretendard'
    ctx.fillText(`${sim.input.age + 4}세 · 2030`, W - 72, 96)
    ctx.textAlign = 'left'

    ctx.font = '120px Pretendard'
    ctx.fillStyle = gold
    ctx.fillText(persona.emoji, 68, 300)

    const titleSize = fitText(ctx, persona.title, W - 144, 84, 56, 900)
    ctx.font = `900 ${titleSize}px Pretendard`
    ctx.fillStyle = gold
    ctx.fillText(persona.title, 72, 420)

    ctx.fillStyle = mist
    ctx.font = '400 30px Pretendard'
    ctx.fillText(wrapLines(ctx, `“${persona.line}”`, W - 144)[0], 74, 478)

    ctx.strokeStyle = 'rgba(255,255,255,0.16)'
    ctx.beginPath()
    ctx.moveTo(72, 540)
    ctx.lineTo(W - 72, 540)
    ctx.stroke()

    ctx.fillStyle = mist
    ctx.font = '700 28px Pretendard'
    ctx.fillText('2030년의 나', 72, 622)

    const amount = formatMan(at30.netWorth)
    const amountSize = fitText(ctx, amount, W - 144, 112, 64, 900)
    ctx.font = `900 ${amountSize}px Pretendard`
    ctx.fillStyle = gold
    ctx.fillText(amount, 72, 730)

    ctx.fillStyle = 'rgba(110,243,255,0.85)'
    ctx.font = '400 26px Pretendard'
    ctx.fillText(
      `연봉 ${formatMan(at30.gross)} · 월 저축 ${formatMan(at30.save)}`,
      74,
      782,
    )

    // 하단 띠
    roundRect(ctx, 56, 840, W - 112, 118, 28)
    const band = ctx.createLinearGradient(56, 840, W - 56, 958)
    band.addColorStop(0, 'rgba(110,243,255,0.16)')
    band.addColorStop(1, 'rgba(157,139,255,0.18)')
    ctx.fillStyle = band
    ctx.fill()
    ctx.strokeStyle = 'rgba(157,139,255,0.35)'
    ctx.stroke()

    ctx.fillStyle = gold
    ctx.font = '700 30px Pretendard'
    ctx.fillText(
      `AI가 내 일 ${Math.round(sim.ai.displacement * 100)}% 대신 · ${Math.round(sim.ai.augmentation * 100)}% 가속`,
      84,
      908,
    )

    ctx.fillStyle = cyan
    ctx.font = '900 26px Pretendard'
    ctx.fillText('future.trendtopichub.com', 56, 1018)
    ctx.textAlign = 'right'
    ctx.fillStyle = 'rgba(155,163,189,0.55)'
    ctx.font = '400 19px Pretendard'
    ctx.fillText('재무 조언 아님 · 시뮬레이션', W - 56, 1018)
    ctx.textAlign = 'left'
  }
}

export function cardFileName(ratio: CardRatio): string {
  return `future-2030-${ratio === 'story' ? 'story-9x16' : 'feed-1x1'}.png`
}

export function renderCardCanvas(
  sim: Simulation,
  persona: Persona,
  ratio: CardRatio,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H[ratio]
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas-unavailable')
  drawCard(ctx, sim, persona, ratio)
  return canvas
}

export async function renderCardBlob(
  sim: Simulation,
  persona: Persona,
  ratio: CardRatio,
): Promise<Blob> {
  await ensureCardFonts()
  const canvas = renderCardCanvas(sim, persona, ratio)
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((value) => resolve(value), 'image/png'),
  )
  if (!blob) throw new Error('png-encode-failed')
  return blob
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 4000)
}

export async function saveCard(
  sim: Simulation,
  persona: Persona,
  ratio: CardRatio,
): Promise<void> {
  const blob = await renderCardBlob(sim, persona, ratio)
  downloadBlob(blob, cardFileName(ratio))
}

export async function shareCard(
  sim: Simulation,
  persona: Persona,
  ratio: CardRatio,
  title: string,
): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const blob = await renderCardBlob(sim, persona, ratio)
  const file = new File([blob], cardFileName(ratio), { type: 'image/png' })
  const nav = navigator as Navigator & {
    canShare?: (data?: ShareData) => boolean
    share?: (data?: ShareData) => Promise<void>
  }
  if (nav.canShare?.({ files: [file] }) && nav.share) {
    try {
      await nav.share({ files: [file], title })
      return 'shared'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
      downloadBlob(blob, cardFileName(ratio))
      return 'downloaded'
    }
  }
  downloadBlob(blob, cardFileName(ratio))
  return 'downloaded'
}
