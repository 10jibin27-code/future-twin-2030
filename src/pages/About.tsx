import { Link } from 'react-router-dom'
import { CONTACT_EMAIL, JOBS } from '../lib/constants'

const METHODS = [
  ['기준 시점', '2026년 12월 = 시작점. 2030년(4년 뒤)과 2035년(9년 뒤)를 한 해씩 계산'],
  ['물가상승률', '2027년 2.4%, 2028년 2.1%, 2029년 이후 2.0%'],
  ['명목임금', '기본 3.0% + 나이별 경력 프리미엄 + 직군 보정'],
  ['기대수익률', '가치관에 따라 연 3.0~6.5% (안정 ↔ 자산 성향)'],
  ['AI 확산', '2027년 0.30 → 2035년 1.00의 S자 곡선'],
  ['시나리오', '현재 유지 / AI 레버리지 가속 / 리스크 주의 3종 비교'],
]

export default function About() {
  return (
    <div className="mx-auto w-full max-w-[760px] px-5 pb-16 pt-10">
      <p className="label-xs">ABOUT</p>
      <h1 className="mt-2 text-[30px] font-black leading-tight tracking-[-0.04em] text-cream">
        4년 뒤의 나를, 숫자로 미리 만나는 곳
      </h1>
      <p className="mt-4 text-[13.5px] leading-relaxed text-mist">
        2030 미래의 나는 나이·직군·월급·저축·AI 활용도만으로 2030년과 2035년의 순자산,
        현금흐름, 직무 변화를 계산하는 무료 웹앱이에요. 로그인도, 결제도, 서버 저장도 없어요.
        입력한 값은 지금 쓰는 브라우저 안에서만 계산되고 사라집니다.
      </p>

      <section className="mt-9">
        <h2 className="text-[18px] font-black text-cream">왜 만들었나</h2>
        <p className="mt-2.5 text-[13px] leading-relaxed text-mist">
          “AI 때문에 내 일이 사라질까”, “지금 월급으로 2030년엔 얼마가 있을까”는 막연해서
          검색만 하다 끝나요. 그래서 내 조건을 넣으면 같은 질문에 숫자로 답하는 도구를 만들었어요.
          재미로 끝나지 않도록, 어떤 가정으로 계산했는지와 얼마나 믿을 만한지도 함께 보여줍니다.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-[18px] font-black text-cream">계산 방식</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {METHODS.map(([label, desc]) => (
            <div
              key={label}
              className="rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 py-3"
            >
              <p className="text-[11px] font-bold text-cyan/80">{label}</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-cream/60">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-[18px] font-black text-cream">직군 8종</h2>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {Object.values(JOBS).map((job) => (
            <span key={job.id} className="chip">
              {job.emoji} {job.label}
            </span>
          ))}
        </div>
        <p className="mt-3 text-[12px] leading-relaxed text-mist">
          각 직군에는 AI 노출도, 직군 기본 대체계수(2035 기준·증강 미적용), 증강계수, 임금상승 보정이
          다르게 들어가요. 결과 화면의 ‘업무 대체율’은 여기에 내 AI 활용도와 확산 속도를 반영해 다시
          계산한 값이라 기본 대체계수보다 낮게 나옵니다.
          방향은 한국은행·IMF·Goldman Sachs·OECD 연구를 참고했고, 크기는 제작자가 정한
          추정값이에요. 그래서 결과에는 항상 “대체율은 해고 확률이 아니라 업무 대체율”이라고
          적어 둡니다.
        </p>
      </section>

      <section className="mt-8 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
        <h2 className="text-[13px] font-black text-cream">운영</h2>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-cream/50">
          트렌드토픽허브가 운영하는 무료 도구예요. 문의는{' '}
          <a className="text-cyan/80 hover:text-cyan" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
          로 주세요. 다른 도구는{' '}
          <a
            className="text-cyan/80 hover:text-cyan"
            href="https://hub.trendtopichub.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            허브
          </a>
          에서 볼 수 있어요.
        </p>
      </section>

      <div className="mt-8 flex flex-wrap gap-2">
        <Link to="/start" className="btn-primary">
          내 2030 칭호 보기
        </Link>
        <Link to="/privacy" className="btn-ghost">
          개인정보처리방침
        </Link>
      </div>
    </div>
  )
}
