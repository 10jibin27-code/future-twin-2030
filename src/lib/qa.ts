import { JOBS, VALUES } from './constants'
import { leverDelta, type LeverKind } from './engine'
import { formatMan, pct } from './format'
import { personaFor } from './personas'
import type { Simulation } from './types'

export interface QaItem {
  id: string
  question: string
  answer: (sim: Simulation) => string
}

const won = (value: number) => `${formatMan(value)} 원`

interface Lever {
  kind: LeverKind
  label: string
}

const LEVERS: Lever[] = [
  { kind: 'save', label: '매달 20만 원 더 모으기' },
  { kind: 'ai', label: 'AI를 업무 루틴에 한 단계 더 넣기' },
  { kind: 'side', label: '월 30만 원짜리 부업 하나 시작하기' },
  { kind: 'invest', label: '현금에만 두지 말고 분산투자 비중 늘리기' },
  { kind: 'fixed', label: '고정비 10% 줄이기' },
]

interface LeverResult extends Lever {
  delta: number
  delayedDelta: number
}

/** 5개 레버를 각각 2035년까지 굴려 증가분을 구한다. */
export function computeLevers(sim: Simulation): LeverResult[] {
  return LEVERS.map((lever) => {
    const delta = leverDelta(sim.input, lever.kind, 1)
    const delayed = leverDelta(sim.input, lever.kind, 5)
    return { ...lever, delta, delayedDelta: delta - delayed }
  }).sort((a, b) => b.delta - a.delta)
}

export const QA_ITEMS: QaItem[] = [
  {
    id: 'first',
    question: '지금 뭘 제일 먼저 바꿔야 해?',
    answer: (sim) => {
      const [top, second] = computeLevers(sim)
      const tail =
        top.delta >= 5000
          ? '다른 건 나중에 해도 돼.'
          : `두 번째는 ${second.label}.`
      return `딱 하나만 해. **${top.label}**. 그것만으로 2035년 내 순자산이 **${won(top.delta)}** 늘어. ${tail}`
    },
  },
  {
    id: 'salary',
    question: '2030년에 내 연봉 얼마야?',
    answer: (sim) => {
      const s = sim.scenarios.A.at2030
      const ai = s.gross - s.grossNoAi
      const base = `지금 약 **${won(sim.gross0)}**에서 2030년엔 **${won(s.gross)}**. `
      return ai >= 0
        ? `${base}그중 **${won(ai)}**는 AI를 쓴 덕분이야.`
        : `${base}AI 때문에 **${won(Math.abs(ai))}**는 깎인 셈이야. 활용도를 올려야 해.`
    },
  },
  {
    id: 'ai-job',
    question: 'AI 때문에 내 일자리 괜찮아?',
    answer: (sim) => {
      const { displacement2035, augmentation, label } = sim.ai
      if (label === '안전') {
        return `2035년에도 AI가 대신하는 건 **${pct(displacement2035)}**뿐이야. 오히려 업무의 **${pct(augmentation)}**를 AI로 빨리 해. 자리를 지킬 수 있어.`
      }
      if (label === '재편') {
        return `일이 사라지진 않는데 내용이 바뀌어. **${pct(displacement2035)}**는 AI 몫이 돼. 그 시간을 판단·조율로 옮겨.`
      }
      return `솔직히 말할게. 2035년에 내 업무의 **${pct(displacement2035)}**는 AI가 해. 지금 쓰는 쪽으로 자리를 옮겨야 해. 늦었지만 아직 돼.`
    },
  },
  {
    id: 'side-invest',
    question: '부업·투자 어떻게 해?',
    answer: (sim) => {
      const levers = computeLevers(sim)
      const side = levers.find((l) => l.kind === 'side')!
      const invest = levers.find((l) => l.kind === 'invest')!
      if (side.delta > invest.delta) {
        const start =
          sim.input.sideIncome === 0
            ? '네 직무 스킬을 작은 상품으로 팔아봐. 거창할 필요 없어.'
            : '지금 하는 부업을 한 단계만 키워.'
        return `나는 투자보다 부업이 더 컸어. 월 30만 원 부업이 **${won(side.delta)}**를 만들어. ${start} 특정 종목은 내가 못 알려줘. 규칙만 정해.`
      }
      return `부업보다 투자 습관이 먼저였어. 수익률 1%p 차이가 **${won(invest.delta)}**야. 특정 종목은 내가 못 알려줘. 규칙만 정해.`
    },
  },
  {
    id: 'regret',
    question: '5년 뒤 후회하는 건?',
    answer: (sim) => {
      const [top] = computeLevers(sim)
      const base = `2031년의 내가 제일 아쉬운 건 **${top.label}**를 2026년에 안 한 거야. 5년 늦게 시작하면 **${won(top.delayedDelta)}**를 놓쳐.`
      return sim.saveRate < 0.12
        ? `${base} 그리고 매달 사라진 소비들. 기억도 안 나.`
        : base
    },
  },
  {
    id: 'peer',
    question: '나 또래보다 잘 사는 편이야?',
    answer: (sim) => {
      const ratio = sim.saveRate / 0.3
      const compare = `저축률은 평균의 **${ratio.toFixed(1)}배**야. ${ratio >= 1 ? '잘하고 있어.' : '아직 여유가 있어.'}`
      const share = Math.round((sim.scenarios.A.at2035.netWorth / 49799) * 100)
      return `${compare} 2035년 내 순자산은 2026년 전체 가구 평균 순자산의 **${share}%** 수준이야.`
    },
  },
  {
    id: 'spend',
    question: '한 달에 얼마 쓰면서 살아?',
    answer: (sim) => {
      const s = sim.scenarios.A.at2030
      const spend = s.net + s.side - s.save
      const base = `2030년 내 한 달: 들어오는 돈 **${won(s.net + s.side)}**, 쓰는 돈 ${won(spend)}, 모으는 돈 **${won(s.save)}**.`
      const gap = spend - sim.spend0 * s.price
      return gap > 0
        ? `${base} 물가보다 **${won(gap)}**만큼 더 쓰게 됐는데, 그건 내가 누린 보상이야.`
        : base
    },
  },
  {
    id: 'letter',
    question: '지금의 나한테 한마디 해줘',
    answer: (sim) => {
      const persona = personaFor(sim)
      const [top] = computeLevers(sim)
      return `나는 ${persona.emoji} ${persona.title}가 됐어. ${persona.line} 근데 너는 더 잘할 수 있어. **${top.label}**, 이번 주에 시작해.`
    },
  },
]

/** 자유 입력을 8문항 중 하나로 연결한다. */
const KEYWORDS: Array<{ id: string; words: string[] }> = [
  { id: 'first', words: ['먼저', '무엇부터', '우선', '바꿔', '바꿔야'] },
  { id: 'salary', words: ['연봉', '월급', '소득', '벌이', '얼마'] },
  { id: 'ai-job', words: ['ai', '인공지능', '일자리', '직업', '대체', '사라'] },
  { id: 'side-invest', words: ['부업', '투자', '주식', '재테크', '수익', '돈 벌'] },
  { id: 'regret', words: ['후회', '아쉬'] },
  { id: 'peer', words: ['또래', '평균', '비교', '잘 사'] },
  { id: 'spend', words: ['소비', '지출', '쓰는', '생활비', '고정비'] },
  { id: 'letter', words: ['한마디', '칭호', '미래의 나', '응원', '위로'] },
]

export function answerFor(text: string, sim: Simulation): { text: string; matched: string } {
  const normalized = text.toLowerCase().replace(/\s+/g, ' ')
  const found = KEYWORDS.find((entry) =>
    entry.words.some((word) => normalized.includes(word)),
  )
  if (found) {
    const item = QA_ITEMS.find((q) => q.id === found.id)!
    return { text: item.answer(sim), matched: item.question }
  }

  const [top] = computeLevers(sim)
  const job = JOBS[sim.input.job]
  const val = VALUES[sim.input.value]

  if (normalized.includes('이직') || normalized.includes('퇴사')) {
    return {
      text: `퇴사는 내가 정해줄 문제가 아니야. 대신 네 ${job.label} 업무 중 **${pct(sim.ai.displacement2035)}**는 2035년까지 AI 몫이 돼. 옮길 거라면 ‘AI를 쓰는 사람’으로 옮겨.`,
      matched: '이직·퇴사',
    }
  }
  if (normalized.includes('결혼') || normalized.includes('집') || normalized.includes('출산')) {
    return {
      text: `그건 내 시뮬레이션에 안 들어 있어. 다만 네 ${val.label} 성향대로 2030년 순자산은 **${won(sim.scenarios.A.at2030.netWorth)}**이야. 큰 결정 전에 이 숫자를 기준선으로 써.`,
      matched: '생애 사건',
    }
  }

  return {
    text: `그건 내가 겪어보지 않은 일이라 함부로 말 안 할게. 대신 지금 확실한 것 하나만. **${top.label}** — 이것만으로 2035년 순자산이 **${won(top.delta)}** 늘어.`,
    matched: '기본 조언',
  }
}
