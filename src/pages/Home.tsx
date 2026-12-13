import { Link } from 'react-router-dom'
import { SectionHeading } from '../components/ui'

const FEATURES = [
  {
    emoji: '📈',
    title: '2030년 순자산·연봉',
    desc: '지금 저축 습관과 임금 성장, 물가를 같이 굴려 4년 뒤 통장을 보여줘요.',
  },
  {
    emoji: '🤖',
    title: 'AI 시대 내 직무 판독',
    desc: '직군별 노출도·대체율·증강 계수로 내 업무가 어떻게 바뀌는지 계산해요.',
  },
  {
    emoji: '💬',
    title: '미래의 나와 1:1 대화',
    desc: '2030년의 내가 지금의 나에게 직접 답해요. “뭘 먼저 바꿔야 해?”',
  },
]

const SAMPLE_PERSONAS = [
  { emoji: '📈', title: '성장 엔진', line: '배우는 속도가 제일 좋은 재테크였어' },
  { emoji: '🚀', title: 'AI 레버리지 마스터', line: '같은 8시간, 산출은 더 커졌어' },
  { emoji: '🐿️', title: '짠테크 다람쥐', line: '월급 절반을 묻어둔 도토리' },
  { emoji: '🧭', title: '커리어 피벗러', line: 'AI 쓰던 덕에 갈아탈 데가 있었어' },
]

const FAQ = [
  {
    q: '입력한 정보가 저장되나요?',
    a: '아니요. 모든 계산은 지금 쓰는 브라우저 안에서만 이뤄지고 서버로 보내지 않아요. 공유 링크에는 나이·직군·연봉·순자산 구간 같은 선택 값만 담기고, 이름·연락처 같은 개인정보는 받지 않아요.',
  },
  {
    q: '숫자가 진짜 미래 예측인가요?',
    a: '예측이 아니라 가정 기반 시뮬레이션이에요. 한국은행·고용노동부 등의 공개 통계와 연구를 참고해 만든 단순화된 모델로, 같은 조건에서 미래가 어떻게 갈릴 수 있는지 비교하는 도구예요.',
  },
  {
    q: '어떤 직군까지 되나요?',
    a: '개발·IT, 기획·마케팅, 디자인·콘텐츠, 사무·경영지원, 영업·고객상담, 금융·전문직, 생산·기술·현장, 의료·교육·공공까지 8개 직군을 다뤄요.',
  },
  {
    q: '얼마나 걸리나요?',
    a: '8개 질문에 탭만 하면 되고 30초 안에 끝나요. 회원가입이나 결제는 없어요.',
  },
]

function PreviewCard() {
  return (
    <div className="relative mx-auto w-full max-w-[380px]">
      <div className="absolute -inset-6 -z-10 rounded-[40px] bg-gradient-to-tr from-cyan/20 via-violet/15 to-rose/10 blur-2xl" />
      <div className="glass relative overflow-hidden rounded-[28px] p-5">
        <div className="flex items-center justify-between">
          <span className="label-xs">SIGNAL · 2030</span>
          <span className="flex items-center gap-1.5 text-[10px] font-bold text-mint">
            <span className="h-1.5 w-1.5 animate-pulse-slow rounded-full bg-mint" />
            연결됨
          </span>
        </div>

        <div className="mt-5 flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/[0.05] text-[20px]">
            📈
          </span>
          <div className="rounded-2xl rounded-tl-md border border-white/10 bg-white/[0.05] px-3.5 py-3">
            <p className="text-[11px] font-bold text-cyan">2030년의 나 · 34세</p>
            <p className="mt-1 text-[13px] leading-relaxed text-cream/90">
              “안녕. 나는 네가 2027년에 시작한 그 습관 위에 서 있어.”
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-white/[0.08] bg-void/40 p-4">
          <p className="text-[10.5px] font-bold tracking-[0.16em] text-dim">2030 순자산</p>
          <p className="num mt-1 text-[34px] font-black leading-none text-cream">
            1억 1,600만<span className="ml-1 text-[16px] font-bold text-mist">원</span>
          </p>
          <p className="mt-1.5 text-[11px] text-cyan/80">지금 돈 가치로 1억 600만 원</p>

          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/[0.07] pt-3.5">
            {[
              ['연봉', '5,640만'],
              ['월 저축', '120만'],
              ['AI 증강', '17%'],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="text-[9.5px] font-bold text-dim">{label}</p>
                <p className="num mt-0.5 text-[13px] font-black text-cream/90">{value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between rounded-xl border border-violet/20 bg-violet/[0.08] px-3.5 py-2.5">
          <span className="text-[10.5px] font-bold text-violet/90">2035 AI 레버리지 격차</span>
          <span className="num text-[13px] font-black text-cream">+8,340만</span>
        </div>
      </div>

      <div className="absolute -right-3 -top-3 rotate-3 rounded-full border border-cyan/30 bg-void/90 px-3 py-1.5 text-[10px] font-black text-cyan shadow-lg">
        30초 완성
      </div>
    </div>
  )
}

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden px-5 pb-10 pt-10 sm:pt-16">
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] opacity-60">
          <div className="grid-floor absolute inset-0" />
        </div>

        <div className="mx-auto grid w-full max-w-[1080px] items-center gap-12 lg:grid-cols-[1.08fr_0.92fr]">
          <div className="rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-bold text-cream/65">
              <span className="text-cyan">2026 → 2030</span> · 4년 뒤 시뮬레이션
            </span>

            <h1 className="mt-5 text-[38px] font-black leading-[1.16] tracking-[-0.045em] text-cream sm:text-[54px]">
              4년 뒤의 나를
              <br />
              <span className="bg-gradient-to-r from-cyan via-[#a9b7ff] to-[#d8a8ff] bg-clip-text text-transparent">
                30초
              </span>
              만에 만나봐
            </h1>

            <p className="mt-4 max-w-[500px] text-[14px] leading-relaxed text-mist sm:text-[15px]">
              연봉·순자산·AI 직무 변화까지. 8번 탭하면 2030년과 2035년의 내가 나와요.
              입력값은 내 폰 밖으로 나가지 않아요.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/start" className="btn-primary">
                미래의 나 만나기
                <span aria-hidden="true">→</span>
              </Link>
              <span className="text-[11.5px] font-semibold text-dim">
                무료 · 로그인 없음 · 30초
              </span>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] text-cream/40">
              <span>한국은행 물가 전망 반영</span>
              <span className="hidden h-1 w-1 rounded-full bg-white/20 sm:block" />
              <span>직군별 AI 대체·증강 계수</span>
              <span className="hidden h-1 w-1 rounded-full bg-white/20 sm:block" />
              <span>시나리오 3종 비교</span>
            </div>
          </div>

          <div className="rise [animation-delay:120ms]">
            <PreviewCard />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-5 py-10">
        <div className="mx-auto w-full max-w-[1080px]">
          <SectionHeading
            eyebrow="RESULT PREVIEW"
            title="결과는 이렇게 나와요"
            desc="재미로 끝나지 않게, 숫자와 근거를 같이 보여줘요."
          />
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {FEATURES.map((feature) => (
              <article
                key={feature.title}
                className="glass rounded-3xl p-5 transition hover:border-white/20"
              >
                <span className="text-[24px]">{feature.emoji}</span>
                <h3 className="mt-3 text-[14.5px] font-black text-cream">{feature.title}</h3>
                <p className="mt-1.5 text-[12px] leading-relaxed text-mist">{feature.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Personas */}
      <section className="px-5 py-8">
        <div className="mx-auto w-full max-w-[1080px]">
          <div className="glass overflow-hidden rounded-[28px] p-6 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="label-xs">YOUR 2030 TITLE</p>
                <h2 className="mt-1.5 text-[20px] font-black tracking-tight text-cream sm:text-[24px]">
                  16개의 칭호 중 하나가 기다려요
                </h2>
              </div>
              <span className="text-[11px] font-semibold text-dim">입력에 따라 달라져요</span>
            </div>

            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              {SAMPLE_PERSONAS.map((persona) => (
                <div
                  key={persona.title}
                  className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] px-4 py-3"
                >
                  <span className="text-[20px]">{persona.emoji}</span>
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-black text-cream">{persona.title}</p>
                    <p className="truncate text-[11px] text-dim">“{persona.line}”</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Trust / model */}
      <section className="px-5 py-10">
        <div className="mx-auto w-full max-w-[1080px]">
          <SectionHeading
            eyebrow="HOW IT WORKS"
            title="감이 아니라, 공개된 숫자로"
            desc="물가·임금·수익률·AI 확산 속도를 모델에 넣고 2026년부터 2035년까지 한 해씩 굴려요."
          />
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['물가상승률', '2.0%', '2029년 이후 물가안정목표'],
              ['명목임금 기본', '3.0%', '2026년 임금상승률 중간값'],
              ['기대수익률', '3.0~6.5%', '가치관별 투자 성향'],
              ['AI 확산 곡선', '0.30 → 1.00', '2027 → 2035년'],
            ].map(([label, value, note]) => (
              <div
                key={label}
                className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4"
              >
                <p className="text-[10.5px] font-bold text-dim">{label}</p>
                <p className="num mt-1 text-[20px] font-black text-cream">{value}</p>
                <p className="mt-1 text-[10px] leading-relaxed text-cream/35">{note}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[10.5px] leading-relaxed text-cream/30">
            직군별 AI 대체확률·증강계수와 시나리오 가정은 연구 결과를 바탕으로 제작자가 정한
            추정값이에요. 실제 개인의 소득·자산·고용을 예측하거나 보장하지 않아요.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-5 py-8">
        <div className="mx-auto w-full max-w-[1080px]">
          <SectionHeading eyebrow="FAQ" title="자주 묻는 질문" />
          <div className="mt-4 space-y-2">
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 py-3.5 open:bg-white/[0.045]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[13px] font-bold text-cream/85">
                  {item.q}
                  <span className="text-[16px] text-dim transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2.5 text-[12px] leading-relaxed text-mist">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="px-5 py-10">
        <div className="relative mx-auto w-full max-w-[1080px] overflow-hidden rounded-[30px] border border-white/10 bg-gradient-to-br from-cyan/[0.12] via-violet/[0.12] to-rose/[0.08] px-6 py-10 text-center sm:py-14">
          <div className="pointer-events-none absolute inset-0 opacity-30">
            <div className="grid-floor absolute inset-0" />
          </div>
          <p className="label-xs relative">2026 · NOW</p>
          <h2 className="relative mt-2 text-[26px] font-black leading-tight tracking-tight text-cream sm:text-[34px]">
            2030년의 너, 지금 얼마 있어?
          </h2>
          <p className="relative mx-auto mt-2 max-w-[440px] text-[13px] text-mist">
            8개 질문이면 충분해요. 결과는 카드로 저장해서 친구에게 보낼 수도 있어요.
          </p>
          <Link to="/start" className="btn-primary relative mt-6">
            내 2030 칭호 보기
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </div>
  )
}
