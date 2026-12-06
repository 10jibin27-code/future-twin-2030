export type JobId = 'J1' | 'J2' | 'J3' | 'J4' | 'J5' | 'J6' | 'J7' | 'J8'
export type ValueId = 'stable' | 'money' | 'growth' | 'free' | 'balance'
export type ScenarioId = 'A' | 'B' | 'C'
export type Horizon = 2030 | 2035

export interface Inputs {
  /** 현재 나이 (대표값) */
  age: number
  /** 직군 */
  job: JobId
  /** 월 실수령액 (만원) */
  net: number
  /** 월 저축·투자액 (만원) */
  save: number
  /** 현재 순자산, 자산−부채 (만원) */
  netWorth: number
  /** 업무 AI 활용도 0~1 */
  ai: number
  /** 사이드 프로젝트 단계 0~1 */
  side: number
  /** 사이드 프로젝트 월 수입 (만원) */
  sideIncome: number
  /** 핵심 가치관 */
  value: ValueId
}

export interface YearPoint {
  year: number
  age: number
  /** 명목 순자산 (만원) */
  netWorth: number
  /** 2026년 화폐가치로 환산한 순자산 */
  realNetWorth: number
  /** 세전 연봉 (만원) */
  gross: number
  /** 월 실수령액 (만원) */
  net: number
  /** 사이드 프로젝트 월 수입 (만원) */
  side: number
  /** 월 저축·투자액 (만원) */
  save: number
  /** 누적 물가 배수 */
  price: number
  /** 그해 적용된 AI 연봉 효과 (%p) */
  aiEffect: number
  /** AI 효과를 0으로 되돌린 연봉 (만원) */
  grossNoAi: number
}

export interface ScenarioResult {
  id: ScenarioId
  name: string
  tagline: string
  color: string
  series: YearPoint[]
  /** 목표 연도 스냅샷 */
  at2030: YearPoint
  at2035: YearPoint
  /** AI 효과를 0으로 되돌렸을 때의 연봉 (만원) */
  gross2030NoAi: number
  /** AI 덕분에 늘어난(줄어든) 2035 연봉 (만원) */
  aiSalaryGain: number
}

export interface AiReadout {
  /** 업무 대체율 0~1 (2030) */
  displacement: number
  /** 업무 증강률 0~1 (2030) */
  augmentation: number
  /** 2035 대체율 */
  displacement2035: number
  /** 2035 증강률 */
  augmentation2035: number
  /** 직무 충격지수 0~1 */
  shockIndex: number
  /** 2035 생존 라벨 */
  label: '안전' | '재편' | '전환 필요'
}

export interface Simulation {
  input: Inputs
  /** 입력값 파생 지표 */
  saveRate: number
  gross0: number
  spend0: number
  /** 3 시나리오 */
  scenarios: Record<ScenarioId, ScenarioResult>
  ai: AiReadout
  /** 2035년 AI 레버리지 격차 (B − A 순자산, 만원) */
  leverageGap2035: number
  /** 2030년 A 시나리오 기준 실질 순자산 (2026년 가치) */
  real2030: number
}
