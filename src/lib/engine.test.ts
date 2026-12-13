import { describe, expect, it } from 'vitest'
import { simulate } from './engine'
import { AI_OPTIONS, JOBS } from './constants'
import type { Inputs, JobId } from './types'

const checkCase: Inputs = {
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

describe('simulate — 기획서 검산 예시', () => {
  it('30세 기획·마케팅 케이스의 시나리오별 순자산이 기획서 값과 ±3% 안에 들어온다', () => {
    const s = simulate(checkCase)
    const near = (actual: number, expected: number, tol = 0.03) =>
      Math.abs(actual - expected) / expected <= tol

    expect(near(s.scenarios.A.at2030.netWorth, 11613)).toBe(true)
    // AI 레버리지(활용도 × 배수)를 넣으면서 B가 활용도에 반응하도록 고친 뒤 값.
    expect(near(s.scenarios.B.at2030.netWorth, 12836)).toBe(true)
    expect(near(s.scenarios.C.at2030.netWorth, 8823)).toBe(true)
    expect(near(s.scenarios.A.at2035.netWorth, 23544)).toBe(true)
    expect(near(s.scenarios.B.at2035.netWorth, 31880)).toBe(true)
    expect(near(s.scenarios.C.at2035.netWorth, 17472)).toBe(true)
  })
})

describe('simulate — 기본 불변식', () => {
  it('B 시나리오는 A보다, A는 C보다 2035년 순자산이 크다', () => {
    const s = simulate(checkCase)
    expect(s.scenarios.B.at2035.netWorth).toBeGreaterThan(s.scenarios.A.at2035.netWorth)
    expect(s.scenarios.A.at2035.netWorth).toBeGreaterThan(s.scenarios.C.at2035.netWorth)
  })

  it('시계열은 2026~2035년 10개 지점을 가진다', () => {
    const s = simulate(checkCase)
    expect(s.scenarios.A.series).toHaveLength(10)
    expect(s.scenarios.A.series[0].year).toBe(2026)
    expect(s.scenarios.A.series[9].year).toBe(2035)
  })

  it('물가로 나눈 실질 순자산은 명목보다 작다 (2030년)', () => {
    const s = simulate(checkCase)
    expect(s.real2030).toBeLessThan(s.scenarios.A.at2030.netWorth)
    expect(s.real2030).toBeGreaterThan(0)
  })

  it('AI를 전혀 안 쓰면 증강 효과는 0, 대체율은 최대가 된다', () => {
    const s = simulate({ ...checkCase, ai: 0 })
    expect(s.ai.augmentation).toBe(0)
    expect(s.ai.displacement).toBeGreaterThan(simulate(checkCase).ai.displacement)
  })

  it('순자산이 음수여도 계산이 깨지지 않고 2035년에 유한값을 낸다', () => {
    const s = simulate({ ...checkCase, netWorth: -3000, save: 15 })
    expect(Number.isFinite(s.scenarios.A.at2035.netWorth)).toBe(true)
  })
})

describe('simulate — AI 활용도가 결과에 연결되는지', () => {
  const levels = AI_OPTIONS.map((option) => option.value)

  it('직군 8종 모두 AI 활용도를 올리면 2035 AI 레버리지 격차가 커진다', () => {
    for (const job of Object.keys(JOBS) as JobId[]) {
      const gaps = levels.map((ai) => simulate({ ...checkCase, job, ai }).leverageGap2035)
      for (let i = 1; i < gaps.length; i += 1) {
        expect(gaps[i]).toBeGreaterThan(gaps[i - 1])
      }
      expect(gaps[0]).toBeGreaterThan(0)
    }
  })

  it('B·C 시나리오 금액이 AI 활용도에 따라 함께 움직인다', () => {
    const low = simulate({ ...checkCase, ai: 0 })
    const high = simulate({ ...checkCase, ai: 1 })
    expect(high.scenarios.B.at2030.netWorth).toBeGreaterThan(low.scenarios.B.at2030.netWorth)
    expect(high.scenarios.C.at2030.netWorth).toBeGreaterThan(low.scenarios.C.at2030.netWorth)
    expect(high.scenarios.B.at2035.netWorth - low.scenarios.B.at2035.netWorth).toBeGreaterThan(1000)
  })

  it('부업 수입을 넣으면 B 시나리오 금액도 함께 오른다', () => {
    const none = simulate({ ...checkCase, side: 0, sideIncome: 0 })
    const some = simulate({ ...checkCase, side: 0.75, sideIncome: 60 })
    expect(some.scenarios.B.at2030.netWorth).toBeGreaterThan(none.scenarios.B.at2030.netWorth)
  })
})
