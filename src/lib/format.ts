/** 금액 표기: 만원 단위 숫자를 한국어 금액으로. */
export function formatMan(value: number): string {
  const abs = Math.abs(value)
  const sign = value < 0 ? '-' : ''
  if (abs >= 10000) {
    const eok = Math.floor(abs / 10000)
    const rest = Math.round((abs % 10000) / 100) * 100
    if (rest >= 10000) return `${sign}${eok + 1}억`
    return rest === 0 ? `${sign}${eok}억` : `${sign}${eok}억 ${rest.toLocaleString('ko-KR')}만`
  }
  return `${sign}${Math.round(abs / 10) * 10 > 0 ? (Math.round(abs / 10) * 10).toLocaleString('ko-KR') : Math.round(abs).toLocaleString('ko-KR')}만`
}

/** 원 단위 금액 (만원 → 원) */
export function formatWon(valueMan: number): string {
  return `${formatMan(valueMan)} 원`
}

/** 퍼센트 */
export function pct(ratio: number, digits = 0): string {
  return `${(ratio * 100).toFixed(digits)}%`
}

/** 부호가 있는 증가분 */
export function signedMan(value: number): string {
  return `${value >= 0 ? '+' : '−'}${formatMan(Math.abs(value))}`
}

/** 카드용 짧은 금액 (1.2억 / 5,920만) */
export function shortMan(value: number): string {
  const abs = Math.abs(value)
  const sign = value < 0 ? '-' : ''
  if (abs >= 10000) return `${sign}${(abs / 10000).toFixed(abs >= 100000 ? 0 : 1).replace('.0', '')}억`
  return `${sign}${Math.round(abs).toLocaleString('ko-KR')}만`
}
