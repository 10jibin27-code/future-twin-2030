import type { JobId, ValueId, ScenarioId } from './types'

export const SITE_URL = 'https://future.trendtopichub.com'
export const SITE_NAME = '2030 미래의 나'
export const SITE_TAGLINE = '4년 뒤 내 순자산·직무·하루를 미리 만나보는 시뮬레이터'
export const CONTACT_EMAIL = '10jibin27@gmail.com'
export const BASE_YEAR = 2026
export const ADSENSE_SLOT = '1577792542'

/** 2027~2035 물가상승률. 2027·2028은 한국은행 전망, 이후는 물가안정목표 2%. */
export const INFLATION = [0.024, 0.021, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02]

/** 명목임금 기본상승률 */
export const WAGE_BASE = 0.03
/** 부채 이자율 (순자산이 음수일 때) */
export const DEBT_RATE = 0.055
/** 2026년 2분기 가계 흑자율 (또래 저축률 기준) */
export const PEER_SAVE_RATE = 0.3
/** 누진세 때문에 실수령은 세전 상승률의 90%만큼 오른다. */
export const NET_ELASTICITY = 0.9

/** AI 확산 곡선 (2027~2035) */
export const DIFFUSION = [0.3, 0.45, 0.6, 0.7, 0.8, 0.87, 0.92, 0.96, 1.0]

/** 경력 프리미엄: 나이별 연봉 상승 보정 (선형 보간) */
const CAREER_POINTS: Array<[number, number]> = [
  [23, 0.022],
  [24, 0.02],
  [27, 0.015],
  [30, 0.01],
  [33, 0.007],
  [37, 0.004],
  [45, 0.002],
]

export function careerPremium(age: number): number {
  if (age <= CAREER_POINTS[0][0]) return CAREER_POINTS[0][1]
  const last = CAREER_POINTS[CAREER_POINTS.length - 1]
  if (age >= last[0]) return last[1]
  for (let i = 0; i < CAREER_POINTS.length - 1; i += 1) {
    const [a0, v0] = CAREER_POINTS[i]
    const [a1, v1] = CAREER_POINTS[i + 1]
    if (age >= a0 && age <= a1) {
      const ratio = (age - a0) / (a1 - a0)
      return v0 + (v1 - v0) * ratio
    }
  }
  return last[1]
}

export interface Job {
  id: JobId
  label: string
  emoji: string
  examples: string
  /** AI 노출도 */
  exposure: number
  /** 2035년 기준 대체율 (증강 없이 방치할 때) */
  displace: number
  /** 증강계수 */
  augment: number
  /** 직군 임금상승 보정 */
  wageAdj: number
  /** 2030년 이 직군의 일이 이렇게 바뀐다 */
  shifts: string[]
}

export const JOBS: Record<JobId, Job> = {
  J1: {
    id: 'J1',
    label: '개발·IT',
    emoji: '💻',
    examples: '백엔드·프론트, 데이터, QA, 인프라',
    exposure: 0.8,
    displace: 0.3,
    augment: 0.85,
    wageAdj: 0.005,
    shifts: [
      '코드 작성보다 “무엇을 만들지” 설계와 검증이 연봉을 가른다',
      'AI 에이전트를 다루는 1인이 3~4인 몫을 처리하는 팀 구조로 재편',
      '요구사항을 AI에게 정확히 번역하는 사람이 리드로 남는다',
    ],
  },
  J2: {
    id: 'J2',
    label: '기획·마케팅',
    emoji: '📊',
    examples: '서비스 기획, PM, 퍼포먼스·브랜드 마케팅',
    exposure: 0.7,
    displace: 0.3,
    augment: 0.7,
    wageAdj: 0.003,
    shifts: [
      '리서치·초안 작성은 AI가, 판단과 이해관계 조율은 사람이 맡는다',
      '실험 설계와 데이터 해석 능력이 직급을 넘어서는 무기가 된다',
      '“기획서 잘 쓰는 사람”보다 “성과를 숫자로 증명하는 사람”이 남는다',
    ],
  },
  J3: {
    id: 'J3',
    label: '디자인·콘텐츠',
    emoji: '🎨',
    examples: 'UI/UX, 영상·디자인, 카피, 에디터',
    exposure: 0.75,
    displace: 0.4,
    augment: 0.65,
    wageAdj: 0,
    shifts: [
      '초안·시안 제작은 AI로 넘어가고 아트디렉션과 브랜드 판단이 남는다',
      '한 사람이 영상·이미지·카피를 묶어 내는 ‘1인 제작소’가 늘어난다',
      '취향과 맥락을 설명할 수 있는 사람이 단가를 지킨다',
    ],
  },
  J4: {
    id: 'J4',
    label: '사무·경영지원',
    emoji: '🗂️',
    examples: '회계·경리, 인사, 총무, 사무보조',
    exposure: 0.8,
    displace: 0.55,
    augment: 0.35,
    wageAdj: -0.003,
    shifts: [
      '정산·문서·일정 관리는 자동화로 흡수되는 속도가 가장 빠르다',
      '단순 처리에서 “예외를 판단하고 책임지는” 업무로 옮겨가야 한다',
      'AI 도구를 도입·관리하는 사무 인력은 오히려 몸값이 오른다',
    ],
  },
  J5: {
    id: 'J5',
    label: '영업·고객상담',
    emoji: '📞',
    examples: 'B2B 영업, CS, 콜센터, 매장 관리',
    exposure: 0.65,
    displace: 0.5,
    augment: 0.4,
    wageAdj: 0,
    shifts: [
      '1차 응대·상담 스크립트는 AI가 처리하고 사람은 클로징에 집중한다',
      '관계와 신뢰가 필요한 B2B·고관여 상품의 가치가 커진다',
      '상담 로그를 읽고 제안으로 바꾸는 사람이 성과를 독식한다',
    ],
  },
  J6: {
    id: 'J6',
    label: '금융·전문직',
    emoji: '🏦',
    examples: '은행·증권, 회계사·세무사, 법무',
    exposure: 0.85,
    displace: 0.35,
    augment: 0.75,
    wageAdj: 0.005,
    shifts: [
      '자료 조사·초안·검토는 AI가 압축하고 판단과 책임이 남는다',
      '자격·전문성 위에 AI 활용 속도를 얹은 사람이 단가를 올린다',
      '컴플라이언스·설명 책임처럼 사람이 서명해야 하는 일이 커진다',
    ],
  },
  J7: {
    id: 'J7',
    label: '생산·기술·현장',
    emoji: '🛠️',
    examples: '제조, 건설, 설비, 물류·운송',
    exposure: 0.3,
    displace: 0.2,
    augment: 0.3,
    wageAdj: 0,
    shifts: [
      '당장의 대체 위험은 낮지만, 문서·견적·보고서는 AI로 빨라진다',
      '장비·센서 데이터를 읽고 고치는 기술자가 더 비싸진다',
      '피지컬 AI·자동화 설비를 운영하는 역할이 새로 생긴다',
    ],
  },
  J8: {
    id: 'J8',
    label: '의료·교육·공공',
    emoji: '🧑‍⚕️',
    examples: '간호·의료기사, 교사·강사, 공무원',
    exposure: 0.55,
    displace: 0.15,
    augment: 0.6,
    wageAdj: 0.002,
    shifts: [
      '기록·행정·준비는 AI가 줄여주고 사람을 대하는 시간이 늘어난다',
      '자격과 신뢰가 방어막이라 대체보다 증강 쪽 이득이 크다',
      'AI를 써서 개인화 수업·돌봄을 설계하는 사람이 주목받는다',
    ],
  },
}

export interface ValueProfile {
  id: ValueId
  label: string
  emoji: string
  /** 기대수익률 */
  r: number
  /** 한계저축률: 소득이 늘어난 만큼 추가로 저축하는 비율 */
  m: number
  /** 임금 보정 */
  wage: number
  /** 부업 성장 보정 */
  side: number
  line: string
}

export const VALUES: Record<ValueId, ValueProfile> = {
  stable: {
    id: 'stable',
    label: '안정',
    emoji: '🛡️',
    r: 0.03,
    m: 0.45,
    wage: 0,
    side: 0.8,
    line: '흔들리지 않는 바닥을 먼저 만든다',
  },
  money: {
    id: 'money',
    label: '돈·자산',
    emoji: '💎',
    r: 0.065,
    m: 0.5,
    wage: 0,
    side: 1.0,
    line: '숫자가 커지는 속도가 곧 자유다',
  },
  growth: {
    id: 'growth',
    label: '성장',
    emoji: '🌱',
    r: 0.05,
    m: 0.4,
    wage: 0.005,
    side: 1.0,
    line: '어제보다 나아진 나를 증명한다',
  },
  free: {
    id: 'free',
    label: '자유',
    emoji: '🕊️',
    r: 0.05,
    m: 0.35,
    wage: 0,
    side: 1.2,
    line: '시간과 장소를 내가 고른다',
  },
  balance: {
    id: 'balance',
    label: '워라밸',
    emoji: '⚖️',
    r: 0.045,
    m: 0.3,
    wage: -0.003,
    side: 0.9,
    line: '일이 삶을 잡아먹지 않게 한다',
  },
}

export interface ScenarioMeta {
  id: ScenarioId
  name: string
  short: string
  tagline: string
  desc: string
  color: string
}

export const SCENARIOS: Record<ScenarioId, ScenarioMeta> = {
  A: {
    id: 'A',
    name: '현재 유지',
    short: '유지',
    tagline: '지금 페이스 그대로',
    desc: 'AI 활용도와 저축 습관을 지금 그대로 두고, 임금·물가·수익률만 흘러가게 한 기준선입니다.',
    color: '#6ef3ff',
  },
  B: {
    id: 'B',
    name: 'AI 레버리지 가속',
    short: '가속',
    tagline: 'AI를 내 몫으로 쓴다',
    desc: '매년 AI 활용도를 끌어올리고 부업을 굴려, 같은 시간으로 더 큰 소득을 만드는 경우입니다.',
    color: '#9d8bff',
  },
  C: {
    id: 'C',
    name: '리스크 주의',
    short: '주의',
    tagline: '복합 악재가 겹친다',
    desc: '직무 대체가 빨라지고 2029년 소득 공백과 자산 충격이 겹치는, 가장 보수적으로 본 경우입니다.',
    color: '#ffc46b',
  },
}

/** 온보딩 질문 */
export interface AgeOption {
  label: string
  value: number
}
export const AGE_OPTIONS: AgeOption[] = [
  { label: '23~25세', value: 24 },
  { label: '26~28세', value: 27 },
  { label: '29~31세', value: 30 },
  { label: '32~34세', value: 33 },
  { label: '35~39세', value: 37 },
]

export const NET_OPTIONS = [
  { label: '200만 원 미만', value: 180 },
  { label: '200~250만 원', value: 225 },
  { label: '250~300만 원', value: 275 },
  { label: '300~350만 원', value: 325 },
  { label: '350~450만 원', value: 400 },
  { label: '450만 원 이상', value: 520 },
]

export const SAVE_OPTIONS = [
  { label: '거의 못 한다 (0~30)', value: 15 },
  { label: '30~70만 원', value: 50 },
  { label: '70~120만 원', value: 95 },
  { label: '120~200만 원', value: 160 },
  { label: '200만 원 이상', value: 230 },
]

export const NET_WORTH_OPTIONS = [
  { label: '빚이 더 많다', value: -1000 },
  { label: '0~1,000만 원', value: 500 },
  { label: '1,000~3,000만 원', value: 2000 },
  { label: '3,000~7,000만 원', value: 5000 },
  { label: '7,000만~1.5억 원', value: 10000 },
  { label: '1.5억 원 이상', value: 20000 },
]

export const AI_OPTIONS = [
  { label: '거의 안 쓴다', value: 0, note: '검색 정도' },
  { label: '가끔 쓴다', value: 0.25, note: '검색 대신' },
  { label: '주 몇 회 업무에', value: 0.5, note: '문서·코드 초안' },
  { label: '매일 루틴으로', value: 0.75, note: '업무 흐름에 내장' },
  { label: '자동화까지 직접', value: 1, note: '에이전트 구축' },
]

export const SIDE_OPTIONS = [
  { label: '없다', value: 0, income: 0, note: '지금은 본업만' },
  { label: '준비·공부 중', value: 0.2, income: 0, note: '아직 수입 없음' },
  { label: '월 30만 원 미만', value: 0.5, income: 15, note: '첫 수입' },
  { label: '월 30~100만 원', value: 0.75, income: 60, note: '용돈 이상' },
  { label: '월 100만 원 이상', value: 1, income: 150, note: '두 번째 월급' },
]

export const DONATE_APPS = [
  {
    name: '퇴사각? 버텨?',
    emoji: '🧾',
    tag: '직장',
    desc: '지금 다니는 회사를 계속 다닐지, 이직할지 손익으로 판독합니다.',
    url: 'https://quit.trendtopichub.com',
  },
  {
    name: '오늘의 계산소',
    emoji: '🧮',
    tag: '계산',
    desc: '실수령액·퇴직금·대출 이자를 같은 기준으로 다시 계산해 봅니다.',
    url: 'https://calc.trendtopichub.com',
  },
  {
    name: '새는 돈 찾기',
    emoji: '🕳️',
    tag: '고정비',
    desc: '구독·통신·멤버십에서 새는 돈을 찾아 연간 금액으로 보여줍니다.',
    url: 'https://leak.trendtopichub.com',
  },
]
