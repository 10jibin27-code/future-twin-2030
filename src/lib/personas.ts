import { JOBS } from './constants'
import { formatMan, pct } from './format'
import type { Simulation } from './types'

export interface Persona {
  key: string
  emoji: string
  title: string
  line: string
}

type Scenario = 'A' | 'B'

/**
 * 2030년의 나 칭호 16종.
 * 위에서부터 검사해 처음 맞는 하나만 준다. 16번은 기본값.
 */
export function personaFor(sim: Simulation, scenario: Scenario = 'A'): Persona {
  const input = sim.input
  const job = JOBS[input.job]
  const at = sim.scenarios[scenario].at2030
  const nw30 = at.netWorth
  const side30 = at.side
  const aug30 = sim.ai.augmentation
  const disp35 = sim.ai.displacement2035

  const fill = (line: string) =>
    line
      .replace('{nw30}', formatMan(nw30))
      .replace('{gross30}', formatMan(at.gross))
      .replace('{side30}', formatMan(side30))
      .replace('{aug30}', pct(aug30))
      .replace('{disp35}', pct(disp35))

  const rules: Array<{ key: string; emoji: string; title: string; line: string; when: boolean }> = [
    {
      key: 'agent',
      emoji: '🤖',
      title: '에이전트 조련사',
      line: 'AI한테 일 시켜놓고 나는 기획만 해. 부업만 월 {side30} 원이야.',
      when: input.ai >= 1 && input.sideIncome >= 60,
    },
    {
      key: 'master',
      emoji: '🚀',
      title: 'AI 레버리지 마스터',
      line: '같은 8시간, 내 산출은 {aug30} 더 커졌어.',
      when: input.ai >= 0.75 && job.augment >= 0.65,
    },
    {
      key: 'njob',
      emoji: '💼',
      title: 'N잡 CEO',
      line: '월급은 기본요금, 부업 {side30} 원이 내 진짜 연봉 협상력이야.',
      when: input.sideIncome >= 60,
    },
    {
      key: 'underdog',
      emoji: '🧗',
      title: '역전의 언더독',
      line: '마이너스에서 시작했는데, 2030엔 플러스 {nw30} 이야.',
      when: input.netWorth < 0 && nw30 > 0,
    },
    {
      key: 'warning',
      emoji: '⏰',
      title: '골든타임 경고등',
      line: '지금 안 바꾸면, 2035년엔 내 일의 {disp35}를 AI가 해.',
      when: disp35 >= 0.25 && input.ai <= 0.25,
    },
    {
      key: 'pivot',
      emoji: '🧭',
      title: '커리어 피벗러',
      line: '직무는 흔들렸지만, AI를 쓰던 덕에 갈아탈 데가 있었어.',
      when: disp35 >= 0.25 && input.ai >= 0.5,
    },
    {
      key: 'castle',
      emoji: '🏰',
      title: '복리 성주',
      line: '3억을 넘기니까 돈이 돈을 벌기 시작했어.',
      when: nw30 >= 30000,
    },
    {
      key: 'squirrel',
      emoji: '🐿️',
      title: '짠테크 다람쥐',
      line: '월급 절반을 묻어둔 도토리가 {nw30}이 됐어.',
      when: sim.saveRate >= 0.45,
    },
    {
      key: 'surfer',
      emoji: '🌊',
      title: '파도타기 서퍼',
      line: '하락장에도 안 팔았더니, 파도가 내 편이더라.',
      when: input.value === 'money' && sim.saveRate >= 0.25,
    },
    {
      key: 'creator',
      emoji: '🎨',
      title: '크리에이터 연금술사',
      line: 'AI는 붓이고, 취향은 나야. 그게 내 단가야.',
      when: input.job === 'J3' && input.ai >= 0.5,
    },
    {
      key: 'growth',
      emoji: '📈',
      title: '성장 엔진',
      line: '연봉 {gross30} 원, 배우는 속도가 제일 좋은 재테크였어.',
      when: input.value === 'growth' && input.ai >= 0.5,
    },
    {
      key: 'shield',
      emoji: '🛡️',
      title: '철밥통 수호자',
      line: 'AI가 못 하는 일을 하니까, 흔들리지 않았어.',
      when: (input.job === 'J7' || input.job === 'J8') && input.value === 'stable',
    },
    {
      key: 'seed',
      emoji: '🌱',
      title: '부업 새싹 농부',
      line: '그때 심은 씨앗이 지금 매달 {side30} 원씩 열려.',
      when: input.side === 0.2 || input.side === 0.5,
    },
    {
      key: 'balance',
      emoji: '⚖️',
      title: '밸런스 장인',
      line: '저녁은 지켰고, 통장도 지켰어. 둘 다 됐어.',
      when: input.value === 'balance' && sim.saveRate >= 0.2,
    },
    {
      key: 'yolo',
      emoji: '🎈',
      title: 'YOLO 탐험가',
      line: '추억은 많은데… 통장은 {nw30}에 멈췄어.',
      when: sim.saveRate < 0.12,
    },
    {
      key: 'builder',
      emoji: '🐢',
      title: '꼼꼼함 빌더',
      line: '느렸지만 안 멈췄어. 그게 내 무기였어.',
      when: true,
    },
  ]

  const hit = rules.find((rule) => rule.when) ?? rules[rules.length - 1]
  return {
    key: hit.key,
    emoji: hit.emoji,
    title: hit.title,
    line: fill(hit.line),
  }
}
