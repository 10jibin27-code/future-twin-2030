import { describe, expect, it } from 'vitest'
import { DEFAULT_INPUTS, inputsFromSearch, inputsToQuery, shareHooks, shareText } from './share'
import { simulate } from './engine'
import { personaFor } from './personas'
import type { Inputs } from './types'

describe('share URL', () => {
  it('입력값을 쿼리로 만들고 그대로 복원한다', () => {
    const input: Inputs = {
      age: 27,
      job: 'J6',
      net: 400,
      save: 160,
      netWorth: -1000,
      ai: 0.75,
      side: 0.5,
      sideIncome: 15,
      value: 'free',
    }
    const restored = inputsFromSearch(inputsToQuery(input))
    expect(restored).toEqual(input)
  })

  it('빈 값·이상한 값은 기본값으로 되돌린다', () => {
    const restored = inputsFromSearch('?a=abc&j=XX&n=&u=999&v=???')
    expect(restored.age).toBe(DEFAULT_INPUTS.age)
    expect(restored.job).toBe(DEFAULT_INPUTS.job)
    expect(restored.net).toBe(DEFAULT_INPUTS.net)
    expect(restored.ai).toBe(1)
    expect(restored.value).toBe(DEFAULT_INPUTS.value)
  })

  it('음수 순자산(부채)을 보존한다', () => {
    const restored = inputsFromSearch('?a=30&j=J2&n=325&s=95&w=-1000&u=50&p=0&c=0&v=growth')
    expect(restored.netWorth).toBe(-1000)
  })
})

describe('share copy', () => {
  it('공유 문구에 칭호·금액·링크가 들어간다', () => {
    const sim = simulate(DEFAULT_INPUTS)
    const persona = personaFor(sim)
    const text = shareText(sim, persona)
    expect(text).toContain(persona.title)
    expect(text).toContain('future.trendtopichub.com/result?')
    expect(text).toContain('2030 순자산')
  })

  it('훅 3종이 모두 비어 있지 않다', () => {
    const hooks = shareHooks(simulate(DEFAULT_INPUTS))
    expect(hooks).toHaveLength(3)
    hooks.forEach((hook) => expect(hook.length).toBeGreaterThan(10))
  })
})
