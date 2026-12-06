import { JOBS, VALUES, AGE_OPTIONS } from './constants'
import { formatMan, shortMan } from './format'
import type { Persona } from './personas'
import type { Inputs, Simulation } from './types'
import type { JobId, ValueId } from './types'
import { SITE_URL } from './constants'

const JOB_IDS = Object.keys(JOBS) as JobId[]
const VALUE_IDS = Object.keys(VALUES) as ValueId[]

export const DEFAULT_INPUTS: Inputs = {
  age: 30,
  job: 'J2',
  net: 325,
  save: 95,
  netWorth: 5000,
  ai: 0.5,
  side: 0,
  sideIncome: 0,
  value: 'growth',
}

export function inputsToQuery(input: Inputs): string {
  const params = new URLSearchParams()
  params.set('a', String(input.age))
  params.set('j', input.job)
  params.set('n', String(input.net))
  params.set('s', String(input.save))
  params.set('w', String(input.netWorth))
  params.set('u', String(Math.round(input.ai * 100)))
  params.set('p', String(Math.round(input.side * 100)))
  params.set('c', String(input.sideIncome))
  params.set('v', input.value)
  return params.toString()
}

function readNumber(
  params: URLSearchParams,
  key: string,
  fallback: number,
  min: number,
  max: number,
): number {
  const raw = params.get(key)
  if (raw === null || raw.trim() === '') return fallback
  const parsed = Number(raw)
  if (!Number.isFinite(parsed)) return fallback
  return Math.min(max, Math.max(min, parsed))
}

/** 공유 링크 파라미터를 입력값으로 복원한다. 이상한 값은 기본값으로. */
export function inputsFromSearch(search: string): Inputs {
  const params = new URLSearchParams(search)
  const jobRaw = params.get('j')
  const valueRaw = params.get('v')
  return {
    age: Math.round(readNumber(params, 'a', DEFAULT_INPUTS.age, 19, 60)),
    job: JOB_IDS.includes(jobRaw as JobId) ? (jobRaw as JobId) : DEFAULT_INPUTS.job,
    net: readNumber(params, 'n', DEFAULT_INPUTS.net, 50, 3000),
    save: readNumber(params, 's', DEFAULT_INPUTS.save, 0, 2000),
    netWorth: readNumber(params, 'w', DEFAULT_INPUTS.netWorth, -100000, 500000),
    ai: readNumber(params, 'u', DEFAULT_INPUTS.ai * 100, 0, 100) / 100,
    side: readNumber(params, 'p', DEFAULT_INPUTS.side * 100, 0, 100) / 100,
    sideIncome: readNumber(params, 'c', DEFAULT_INPUTS.sideIncome, 0, 1000),
    value: VALUE_IDS.includes(valueRaw as ValueId)
      ? (valueRaw as ValueId)
      : DEFAULT_INPUTS.value,
  }
}

export function hasInputParams(search: string): boolean {
  return new URLSearchParams(search).has('a')
}

export function shareUrl(input: Inputs): string {
  return `${SITE_URL}/result?${inputsToQuery(input)}`
}

/** 맞춤법상 자연스러운 나이 표기 */
export function ageLabel(age: number, yearsLater: number): string {
  return `${age + yearsLater}세`
}

export function shareText(sim: Simulation, persona: Persona): string {
  const nw30 = sim.scenarios.A.at2030.netWorth
  return [
    `🔮 2030년의 나: ${persona.emoji} ${persona.title}`,
    `"${persona.line}"`,
    '',
    `2030 순자산 ${formatMan(nw30)} · 연봉 ${formatMan(sim.scenarios.A.at2030.gross)} · AI 증강 ${Math.round(sim.ai.augmentation * 100)}%`,
    `2035년 AI 레버리지 격차 ${shortMan(sim.leverageGap2035)}`,
    '',
    '너의 2030 칭호는? 30초면 나와 👇',
    shareUrl(sim.input),
  ].join('\n')
}

/** 공유 훅 3종 (A/B/C 로테이션) */
export function shareHooks(sim: Simulation): string[] {
  return [
    '4년 뒤 내 칭호 나왔다. 너는 뭐 나와?',
    `2030년의 나한테 물어봤는데 첫마디가 이거였음 — "${sim.scenarios.A.at2030.netWorth >= 0 ? formatMan(sim.scenarios.A.at2030.netWorth) : formatMan(0)}"`,
    `AI 쓰냐 안 쓰냐로 2035년 순자산 ${shortMan(Math.abs(sim.leverageGap2035))} 차이 난대`,
  ]
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* 폴백 */
  }
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.top = '-9999px'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}

export { AGE_OPTIONS }
