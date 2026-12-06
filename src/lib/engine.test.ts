import { describe, expect, it } from 'vitest'
import { simulate } from './engine'
import type { Inputs } from './types'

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
    expect(near(s.scenarios.B.at2030.netWorth, 12349)).toBe(true)
    expect(near(s.scenarios.C.at2030.netWorth, 8823)).toBe(true)
    expect(near(s.scenarios.A.at2035.netWorth, 23544)).toBe(true)
    expect(near(s.scenarios.B.at2035.netWorth, 29464)).toBe(true)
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
