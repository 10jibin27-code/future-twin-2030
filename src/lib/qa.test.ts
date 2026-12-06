import { describe, expect, it } from 'vitest'
import { simulate } from './engine'
import { QA_ITEMS, answerFor, computeLevers } from './qa'
import { DEFAULT_INPUTS } from './share'
import type { Inputs } from './types'

const base: Inputs = DEFAULT_INPUTS

const FORBIDDEN = ['보장', '확실', '반드시', '수익률 ○', '코인']

describe('lever engine', () => {
  it('레버 5개를 큰 순서로 정렬하고, 모두 유한한 증가분을 낸다', () => {
    const levers = computeLevers(simulate(base))
    expect(levers).toHaveLength(5)
    for (let i = 1; i < levers.length; i += 1) {
      expect(levers[i - 1].delta).toBeGreaterThanOrEqual(levers[i].delta)
    }
    levers.forEach((lever) => {
      expect(Number.isFinite(lever.delta)).toBe(true)
      expect(lever.delayedDelta).toBeGreaterThanOrEqual(0)
    })
    expect(levers[0].delta).toBeGreaterThan(0)
  })

  it('AI 활용도를 올리는 레버는 2035 순자산을 늘린다', () => {
    const levers = computeLevers(simulate(base))
    const ai = levers.find((lever) => lever.kind === 'ai')!
    expect(ai.delta).toBeGreaterThan(0)
  })
})

describe('Q&A', () => {
  it('8문항 모두 비어 있지 않은 답을 만든다', () => {
    const sim = simulate(base)
    for (const item of QA_ITEMS) {
      const answer = item.answer(sim)
      expect(answer.length).toBeGreaterThan(20)
      expect(answer).not.toContain('NaN')
      expect(answer).not.toContain('undefined')
    }
  })

  it('금지 표현을 쓰지 않는다', () => {
    const sim = simulate(base)
    for (const item of QA_ITEMS) {
      const answer = item.answer(sim)
      FORBIDDEN.forEach((word) => expect(answer.includes(word)).toBe(false))
    }
  })

  it('자유 입력을 키워드로 연결한다', () => {
    const sim = simulate(base)
    expect(answerFor('부업이랑 투자 뭐부터?', sim).matched).toBe('부업·투자 어떻게 해?')
    expect(answerFor('AI 때문에 일자리 괜찮아?', sim).matched).toBe('AI 때문에 내 일자리 괜찮아?')
    expect(answerFor('5년 뒤 후회하는 거 있어?', sim).matched).toBe('5년 뒤 후회하는 건?')
  })

  it('모르는 질문에는 1순위 레버로 답한다', () => {
    const sim = simulate(base)
    const result = answerFor('오늘 점심 뭐 먹지', sim)
    expect(result.matched).toBe('기본 조언')
    expect(result.text).toContain('2035년 순자산')
  })

  it('이직·퇴사 질문에는 퇴사 권유 대신 직무 대체율을 돌려준다', () => {
    const sim = simulate({ ...base, job: 'J4' })
    const result = answerFor('나 이직해야 할까?', sim)
    expect(result.matched).toBe('이직·퇴사')
    expect(result.text).toContain('2035년')
  })
})
