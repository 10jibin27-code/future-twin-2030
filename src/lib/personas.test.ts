import { describe, expect, it } from 'vitest'
import { simulate } from './engine'
import { personaFor } from './personas'
import type { Inputs } from './types'
import { DEFAULT_INPUTS } from './share'

const base: Inputs = {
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

describe('personaFor', () => {
  it('기획서 검산 예시는 성장 엔진이 된다', () => {
    const persona = personaFor(simulate({ ...base, ai: 0.5 }))
    expect(persona.title).toBe('성장 엔진')
    expect(persona.emoji).toBe('📈')
    expect(persona.line.length).toBeGreaterThan(5)
  })

  it('AI를 거의 안 쓰는 사무직은 골든타임 경고등이 된다', () => {
    const persona = personaFor(
      simulate({ ...base, job: 'J4', ai: 0.25, value: 'stable', save: 50 }),
    )
    expect(persona.title).toBe('골든타임 경고등')
  })

  it('부업 수입이 있으면 N잡 CEO가 된다', () => {
    const persona = personaFor(
      simulate({ ...base, side: 0.75, sideIncome: 60, value: 'money' }),
    )
    expect(persona.title).toBe('N잡 CEO')
  })

  it('부채 상태에서 2030년 플러스가 되면 역전의 언더독', () => {
    const persona = personaFor(
      simulate({ ...base, netWorth: -1000, save: 160, ai: 0.5, value: 'growth', job: 'J1' }),
    )
    expect(persona.title).toBe('역전의 언더독')
    expect(persona.line).toContain('플러스')
  })

  it('어떤 입력에도 반드시 칭호 하나가 나온다', () => {
    const cases: Inputs[] = [
      DEFAULT_INPUTS,
      { ...base, job: 'J7', value: 'balance', ai: 0, save: 0 },
      { ...base, job: 'J8', value: 'stable', ai: 1, netWorth: 100000 },
      { ...base, job: 'J3', value: 'free', ai: 0.75, side: 1, sideIncome: 150 },
    ]
    for (const input of cases) {
      const persona = personaFor(simulate(input))
      expect(persona.title.length).toBeGreaterThan(1)
      expect(persona.line).not.toContain('{')
    }
  })

  it('B 시나리오로 보면 다른 칭호가 나올 수 있다', () => {
    const sim = simulate({ ...base, ai: 0.75, value: 'money' })
    const a = personaFor(sim, 'A')
    const b = personaFor(sim, 'B')
    expect(typeof a.title).toBe('string')
    expect(typeof b.title).toBe('string')
  })
})
