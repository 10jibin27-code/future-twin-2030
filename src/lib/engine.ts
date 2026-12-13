import {
  BASE_YEAR,
  DEBT_RATE,
  DIFFUSION,
  INFLATION,
  JOBS,
  NET_ELASTICITY,
  VALUES,
  WAGE_BASE,
  careerPremium,
} from './constants'
import type {
  AiReadout,
  Inputs,
  ScenarioId,
  ScenarioResult,
  Simulation,
  YearPoint,
} from './types'

export type LeverKind = 'save' | 'ai' | 'side' | 'invest' | 'fixed'

/**
 * AI 레버리지 배수 — 지금 AI를 많이 쓸수록 같은 활용을 더 큰 산출로 굴린다.
 * 1 + AI_LEVERAGE * 활용도 이므로, 활용도 100%면 AI 효과가 1.85배가 된다.
 * (이 값이 없으면 활용도를 올릴수록 A와 B의 차이가 줄어드는 역전이 생긴다.)
 */
export const AI_LEVERAGE = 1.6
/** B 시나리오가 매년 올리는 증강 실행력 */
export const AI_AUGMENT_PACE = 0.1
/** 지금 AI를 쓰는 만큼 실행력(증강계수)도 함께 올라가는 폭 */
export const AI_AUGMENT_PER_UTIL = 0.4
/** B 시나리오가 매년 올리는 AI 활용도 */
export const AI_UTIL_PACE = 0.25

/** 한 해의 AI 연봉 효과(%p). 활용도·증강실행력·확산·레버리지를 한 곳에서 계산한다. */
export function aiEffectOf(
  job: { exposure: number; displace: number },
  augment: number,
  u: number,
  diffusion: number,
  leverage = 1,
): number {
  const productive = Math.min(1, augment) * clamp(u, 0, 1)
  return job.exposure * (productive * 0.03 - (1 - productive) * job.displace * 0.04) * diffusion * leverage
}

export interface RunOptions {
  lever?: LeverKind
  /** 레버를 적용하기 시작하는 연차 (1 = 2027) */
  startT?: number
}

/** 실수령 → 세전 연봉 환산 계수 (4대보험·소득세 근사) */
export function grossFactor(net: number): number {
  if (net < 300) return 0.87
  if (net <= 450) return 0.83
  return 0.79
}

export function grossFromNet(net: number): number {
  return (net * 12) / grossFactor(net)
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function priceAt(t: number): number {
  let p = 1
  for (let i = 0; i < t; i += 1) p *= 1 + INFLATION[i]
  return p
}

function diffusionAt(t: number): number {
  return DIFFUSION[clamp(t, 1, DIFFUSION.length) - 1]
}

interface YearParams {
  u: number
  augment: number
  displace: number
  diffusion: number
  inflation: number
  returnAdj: number
  marginalSave: number
  shock: boolean
  /** 지금 활용도를 지렛대로 삼는 AI 생산성 배수 (A·C는 1) */
  leverage: number
}

function scenarioParams(
  id: ScenarioId,
  t: number,
  input: Inputs,
  u0: number,
): YearParams {
  const job = JOBS[input.job]
  if (id === 'B') {
    return {
      u: Math.min(1, u0 + AI_UTIL_PACE * t),
      augment: Math.min(1, job.augment + AI_AUGMENT_PACE + AI_AUGMENT_PER_UTIL * u0),
      displace: job.displace,
      diffusion: Math.min(1, diffusionAt(t)),
      inflation: INFLATION[t - 1],
      returnAdj: 0,
      marginalSave: VALUES[input.value].m + 0.1,
      shock: false,
      leverage: 1 + AI_LEVERAGE * u0,
    }
  }
  if (id === 'C') {
    return {
      u: u0,
      augment: job.augment,
      displace: Math.min(0.9, job.displace * 1.5),
      diffusion: Math.min(1, diffusionAt(t) * 1.2),
      inflation: INFLATION[t - 1] + 0.005,
      returnAdj: -0.02,
      marginalSave: VALUES[input.value].m,
      shock: t === 3,
      leverage: 1,
    }
  }
  return {
    u: u0,
    augment: job.augment,
    displace: job.displace,
    diffusion: diffusionAt(t),
    inflation: INFLATION[t - 1],
    returnAdj: 0,
    marginalSave: VALUES[input.value].m,
    shock: false,
    leverage: 1,
  }
}

function sideIncomeFor(
  id: ScenarioId,
  t: number,
  input: Inputs,
  price: number,
): number {
  const val = VALUES[input.value]
  if (id === 'C') return input.sideIncome * 0.8 * price
  if (id === 'A') return input.sideIncome * price
  // B는 지금 부업 수입(없으면 시작 가정 20만 원)에서 AI로 굴려 키운다.
  // 예전에는 부업이 없으면 입력과 무관한 고정 곡선을 썼는데, 그러면
  // 입력을 어떻게 바꿔도 B 금액이 움직이지 않았다.
  const base = Math.max(input.sideIncome, 20)
  return Math.min(400, base * 1.35 ** (t - 1) * val.side)
}

/** 한 시나리오를 2026→2035로 굴린다. */
export function runScenario(
  input: Inputs,
  id: ScenarioId,
  options: RunOptions = {},
): ScenarioResult {
  const job = JOBS[input.job]
  const val = VALUES[input.value]
  const gross0 = grossFromNet(input.net)
  const startT = options.startT ?? 1

  let gross = gross0
  let net = input.net
  let side = input.sideIncome
  let netWorth = input.netWorth
  let price = 1
  let noAiGross = gross0

  const series: YearPoint[] = [
    {
      year: BASE_YEAR,
      age: input.age,
      netWorth,
      realNetWorth: netWorth,
      gross,
      net,
      side,
      save: input.save,
      price: 1,
      aiEffect: 0,
      grossNoAi: gross0,
    },
  ]

  for (let t = 1; t <= 9; t += 1) {
    const on = options.lever !== undefined && t >= startT
    const lever = on ? options.lever : undefined

    const u0 = lever === 'ai' ? Math.min(1, input.ai + 0.25) : input.ai
    const p = scenarioParams(id, t, input, u0)
    // "AI를 한 단계 더" 레버는 B처럼 지금 활용을 지렛대로 굴린다(레버 전용 증강).
    if (lever === 'ai') {
      p.leverage = 1 + AI_LEVERAGE * input.ai
      p.augment = Math.min(1, p.augment + AI_AUGMENT_PER_UTIL * 0.25)
    }
    price *= 1 + p.inflation
    const age = input.age + t

    const aiEffect = aiEffectOf(job, p.augment, p.u, p.diffusion, p.leverage)

    const growth =
      WAGE_BASE + careerPremium(age) + job.wageAdj + val.wage + aiEffect
    const growthNoAi = WAGE_BASE + careerPremium(age) + job.wageAdj + val.wage

    gross *= 1 + growth
    noAiGross *= 1 + growthNoAi
    net *= 1 + NET_ELASTICITY * growth
    side = sideIncomeFor(id, t, input, price)

    if (lever === 'side') {
      const started = Math.max(input.sideIncome, 30) * 1.2 ** (t - 1)
      side = Math.max(side, Math.min(400, started))
    }

    if (p.shock) {
      gross *= 0.9
      net *= 0.9
    }

    let baseSaveMan = input.save
    if (lever === 'save') baseSaveMan += 20
    if (lever === 'fixed') baseSaveMan += 0.1 * (input.net + input.sideIncome - input.save)
    const baseSave = baseSaveMan * price
    const extraIncome =
      Math.max(0, net - input.net * price) +
      Math.max(0, side - input.sideIncome * price)
    // 계획한 소득에 못 미치면 그만큼 저축도 줄어든다(저축 여력은 소득을 넘을 수 없다).
    // 예전에는 소득이 줄어도 저축이 그대로라, C(리스크) 금액이 입력과 무관하게 고정돼 보였다.
    const planIncome = input.net * price + input.sideIncome * price
    const realized = net + side
    const shortfall = realized < planIncome ? clamp(realized / Math.max(1, planIncome), 0.5, 1) : 1
    const save = Math.min((net + side) * 0.9, (baseSave + p.marginalSave * extraIncome) * shortfall)

    const returnAdd = lever === 'invest' ? 0.01 : 0
    const rate =
      netWorth < 0 ? DEBT_RATE : val.r + p.returnAdj + returnAdd
    let next = netWorth * (1 + rate)
    if (p.shock && next > 0) next *= 0.8
    next += 12 * save * (p.shock ? 0.75 : 1)
    netWorth = Math.round(next)

    series.push({
      year: BASE_YEAR + t,
      age,
      netWorth,
      realNetWorth: Math.round(netWorth / price),
      gross: Math.round(gross),
      net: Math.round(net),
      side: Math.round(side),
      save: Math.round(save),
      price,
      aiEffect,
      grossNoAi: Math.round(noAiGross),
    })
  }

  return {
    id,
    name: id === 'A' ? '현재 유지' : id === 'B' ? 'AI 레버리지 가속' : '리스크 주의',
    tagline:
      id === 'A'
        ? '지금 페이스 그대로'
        : id === 'B'
          ? 'AI를 내 몫으로 쓴다'
          : '복합 악재가 겹친다',
    color: id === 'A' ? '#6ef3ff' : id === 'B' ? '#9d8bff' : '#ffc46b',
    series,
    at2030: series[4],
    at2035: series[9],
    gross2030NoAi: Math.round(noAiGross),
    aiSalaryGain: Math.round(gross - noAiGross),
  }
}

/** 레버 하나를 지금(또는 startT부터) 적용했을 때 2035년 순자산 증가분 */
export function leverDelta(
  input: Inputs,
  lever: LeverKind,
  startT = 1,
): number {
  const base = runScenario(input, 'A')
  const alt = runScenario(input, 'A', { lever, startT })
  return alt.at2035.netWorth - base.at2035.netWorth
}

export function simulate(input: Inputs): Simulation {
  const job = JOBS[input.job]
  const saveRate = clamp(input.save / Math.max(1, input.net), 0, 0.9)
  const gross0 = grossFromNet(input.net)
  const spend0 = input.net + input.sideIncome - input.save

  const scenarios = {
    A: runScenario(input, 'A'),
    B: runScenario(input, 'B'),
    C: runScenario(input, 'C'),
  }

  const d2030 = diffusionAt(4)
  const displacement = clamp(
    job.exposure * job.displace * (1 - job.augment * input.ai) * d2030,
    0,
    1,
  )
  const augmentation = clamp(job.exposure * job.augment * input.ai * d2030, 0, 1)
  const displacement2035 = clamp(
    job.exposure * job.displace * (1 - job.augment * input.ai),
    0,
    1,
  )
  const augmentation2035 = clamp(job.exposure * job.augment * input.ai, 0, 1)
  const shockIndex = clamp(
    job.exposure * job.displace * (1 - job.augment * input.ai),
    0,
    1,
  )

  const ai: AiReadout = {
    displacement,
    augmentation,
    displacement2035,
    augmentation2035,
    shockIndex,
    label: displacement2035 < 0.15 ? '안전' : displacement2035 < 0.3 ? '재편' : '전환 필요',
  }

  return {
    input,
    saveRate,
    gross0,
    spend0,
    scenarios,
    ai,
    leverageGap2035: scenarios.B.at2035.netWorth - scenarios.A.at2035.netWorth,
    real2030: scenarios.A.at2030.realNetWorth,
  }
}

export { priceAt }
