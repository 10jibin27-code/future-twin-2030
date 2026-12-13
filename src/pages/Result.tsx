import { useMemo, useState } from 'react'
import { Navigate, Link, useSearchParams } from 'react-router-dom'
import AdSlot from '../components/AdSlot'
import FutureChat from '../components/FutureChat'
import WealthChart from '../components/WealthChart'
import { Bar, Pill, RichText, SectionHeading } from '../components/ui'
import { DONATE_APPS, JOBS, SCENARIOS, VALUES } from '../lib/constants'
import { formatMan, pct, signedMan } from '../lib/format'
import { simulate } from '../lib/engine'
import { cardFileName, saveCard, shareCard } from '../lib/card'
import { personaFor } from '../lib/personas'
import { copyText, hasInputParams, inputsFromSearch, inputsToQuery, shareUrl } from '../lib/share'
import type { Horizon, ScenarioId } from '../lib/types'

export default function Result() {
  const [params] = useSearchParams()
  const search = params.toString()
  const valid = hasInputParams(search)
  const inputs = useMemo(() => inputsFromSearch(search), [search])
  const sim = useMemo(() => simulate(inputs), [inputs])
  const persona = useMemo(() => personaFor(sim), [sim])
  const nextPersona = useMemo(() => personaFor(sim, 'B'), [sim])

  const [scenario, setScenario] = useState<ScenarioId>('A')
  const [horizon, setHorizon] = useState<Horizon>(2030)
  const [toast, setToast] = useState('')

  if (!valid) return <Navigate to="/start" replace />

  const active = sim.scenarios[scenario]
  const point = horizon === 2030 ? active.at2030 : active.at2035
  const augmentation = horizon === 2030 ? sim.ai.augmentation : sim.ai.augmentation2035
  const displacement = horizon === 2030 ? sim.ai.displacement : sim.ai.displacement2035
  const job = JOBS[inputs.job]
  const value = VALUES[inputs.value]
  const delta = point.netWorth - inputs.netWorth
  const downGap = sim.scenarios.A.at2035.netWorth - sim.scenarios.C.at2035.netWorth

  const flash = (message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 2200)
  }

  const handleCopy = async () => {
    const ok = await copyText(shareUrl(inputs))
    flash(ok ? '결과 링크를 복사했어요' : '복사에 실패했어요. 주소창의 링크를 복사해 주세요')
  }

  const handleSave = async (ratio: 'story' | 'square') => {
    try {
      await saveCard(sim, persona, ratio)
      flash(`${cardFileName(ratio)} 저장 중`)
    } catch {
      flash('이미지를 만들지 못했어요. 잠시 후 다시 시도해 주세요')
    }
  }

  const handleShare = async () => {
    try {
      const result = await shareCard(sim, persona, 'story', '2030 미래의 나')
      if (result === 'downloaded') flash('공유 시트를 지원하지 않아 이미지로 저장했어요')
    } catch {
      flash('공유하지 못했어요')
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1080px] px-5 pb-16 pt-5">
      {/* 상단 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Link
            to="/"
            className="grid h-8 w-8 place-items-center rounded-full border border-white/10 text-[13px] text-cream/60 hover:border-white/25"
            aria-label="홈으로"
          >
            ←
          </Link>
          <span className="rounded-full border border-cyan/25 bg-cyan/[0.08] px-3 py-1 text-[10.5px] font-bold text-cyan">
            🔮 시뮬레이션 결과 · 예측이 아닌 가정 기반 추정
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={handleCopy} className="chip">
            링크 복사
          </button>
          <Link to={`/start?${inputsToQuery(inputs)}`} className="chip">
            입력 수정
          </Link>
        </div>
      </div>

      {/* 히어로 */}
      <section className="relative mt-4 overflow-hidden rounded-[30px] border border-white/10 bg-white/[0.03] p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-violet/20 blur-3xl" />
        <div className="pointer-events-none absolute -left-20 bottom-0 h-52 w-52 rounded-full bg-cyan/15 blur-3xl" />

        <div className="relative grid gap-7 lg:grid-cols-[1fr_0.92fr]">
          <div>
            <p className="label-xs">2030년의 나 · {inputs.age + 4}세</p>
            <div className="mt-3 flex items-start gap-3.5">
              <span className="text-[42px] leading-none">{persona.emoji}</span>
              <div>
                <h1 className="text-[28px] font-black leading-tight tracking-[-0.04em] text-cream sm:text-[34px]">
                  {persona.title}
                </h1>
                <p className="mt-1.5 text-[13px] leading-relaxed text-cream/60">
                  “{persona.line}”
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              <Pill>{job.emoji} {job.label}</Pill>
              <Pill>{value.emoji} {value.label} 우선</Pill>
              <Pill>계산 기준 {inputs.age}세</Pill>
              <Pill>저축률 {pct(sim.saveRate)}</Pill>
              <Pill tone={sim.ai.label === '안전' ? 'cyan' : sim.ai.label === '재편' ? 'violet' : 'amber'}>
                직무 {sim.ai.label}
              </Pill>
            </div>

            <div className="mt-5 rounded-2xl border border-white/[0.08] bg-void/35 px-4 py-3">
              <p className="text-[10.5px] font-bold text-dim">AI 가속으로 갔을 때의 나</p>
              <p className="mt-1 text-[12.5px] text-cream/75">
                {nextPersona.emoji}{' '}
                <span className="font-black text-cream">
                  {nextPersona.title === persona.title ? '칭호는 그대로' : nextPersona.title}
                </span>
                <span className="text-cream/45">
                  {' '}
                  · 2030 순자산 {formatMan(sim.scenarios.B.at2030.netWorth)}
                </span>
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.09] bg-void/40 p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold text-cream/60">
                {horizon}년 {scenario === 'A' ? '현재 유지' : scenario === 'B' ? 'AI 가속' : '리스크 주의'}
              </p>
              <div className="flex rounded-full border border-white/10 bg-white/[0.04] p-0.5">
                {([2030, 2035] as Horizon[]).map((year) => (
                  <button
                    key={year}
                    type="button"
                    onClick={() => setHorizon(year)}
                    className={`rounded-full px-3 py-1 text-[11px] font-black transition ${
                      horizon === year ? 'bg-cream text-void' : 'text-cream/50'
                    }`}
                  >
                    {year}
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-3 text-[10.5px] font-bold tracking-[0.14em] text-dim">
              예상 순자산
            </p>
            <p className="num mt-1 text-[36px] font-black leading-none tracking-[-0.05em] text-cream sm:text-[42px]">
              {formatMan(point.netWorth)}
              <span className="ml-1.5 text-[15px] font-bold text-mist">원</span>
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
              <span className="text-cyan/85">지금 돈 가치로 {formatMan(point.realNetWorth)}</span>
              <span className={delta >= 0 ? 'text-mint' : 'text-amber'}>
                지금보다 {signedMan(delta)}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/[0.08] pt-3.5">
              {[
                ['연봉', formatMan(point.gross)],
                ['월 저축', formatMan(point.save)],
                ['AI 증강', pct(augmentation)],
              ].map(([label, valueText]) => (
                <div key={label}>
                  <p className="text-[9.5px] font-bold text-dim">{label}</p>
                  <p className="num mt-0.5 text-[13px] font-black text-cream/90">{valueText}</p>
                </div>
              ))}
            </div>

            <p className="mt-3 text-[9.5px] leading-relaxed text-cream/25">
              {horizon === 2030 ? '오차 범위 ±15% · 2035년 ±30%의 가정 기반 추정' : '9년 복리라 수익률 1%p 차이가 크게 벌어져요'}
            </p>
          </div>
        </div>
      </section>

      {/* 시나리오 3종 */}
      <section className="mt-3 grid gap-2 sm:grid-cols-3">
        {(['A', 'B', 'C'] as ScenarioId[]).map((id) => {
          const meta = SCENARIOS[id]
          const result = sim.scenarios[id]
          const value2 = horizon === 2030 ? result.at2030.netWorth : result.at2035.netWorth
          const on = scenario === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => setScenario(id)}
              aria-pressed={on}
              className={`rounded-2xl border px-4 py-3.5 text-left transition ${
                on
                  ? 'border-white/25 bg-white/[0.07]'
                  : 'border-white/[0.07] bg-white/[0.02] hover:border-white/15'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[12px] font-black text-cream/85">
                  <span className="h-2 w-2 rounded-full" style={{ background: meta.color }} />
                  {meta.name}
                </span>
                <span className="text-[9.5px] font-bold text-cream/35">{meta.short}</span>
              </div>
              <p className="num mt-2 text-[18px] font-black text-cream">{formatMan(value2)}</p>
              <p className="mt-0.5 text-[10.5px] text-dim">{meta.tagline}</p>
            </button>
          )
        })}
      </section>

      {/* 차트 */}
      <section className="glass mt-3 rounded-3xl p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[14px] font-black text-cream">2026 → 2035 순자산 경로</h2>
          <p className="text-[10.5px] text-dim">{SCENARIOS[scenario].desc}</p>
        </div>
        <div className="mt-1">
          <WealthChart sim={sim} active={scenario} highlight={horizon} />
        </div>
      </section>

      {/* AI 직무 */}
      <section className="mt-3 grid gap-3 lg:grid-cols-[1fr_1fr]">
        <div className="glass rounded-3xl p-5">
          <SectionHeading
            eyebrow="AI × MY JOB"
            title={`${job.emoji} ${job.label}의 2030년`}
            desc={job.examples}
          />
          <div className="mt-5 space-y-4">
            <Bar
              label="업무 대체율 — AI가 대신하는 몫"
              value={displacement}
              color="#ffc46b"
              caption={`${horizon}년 내 업무 · ${sim.ai.label === '전환 필요' ? '지금 쓰는 쪽으로 옮겨야 해요' : '사람이 판단·조율하는 일은 남아요'}`}
            />
            <Bar
              label="업무 증강률 — AI로 빨라지는 몫"
              value={augmentation}
              color="#6ef3ff"
              caption={`${horizon}년 내 업무 · AI 활용도 ${pct(inputs.ai)} 기준`}
            />
            <p className="text-[10px] leading-relaxed text-cream/30">
              계산식: 대체율 = 직군 노출도 × 대체계수 × (1 − 증강계수 × 활용도) × 확산. 같은 직군이라도
              활용도가 높을수록 대체율이 낮아져요. 확산은 2030년 0.70, 2035년 1.00으로 적용합니다.
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 py-3">
            <div>
              <p className="text-[10.5px] font-bold text-dim">2030년 AI 연봉 효과</p>
              <p className="num mt-0.5 text-[18px] font-black text-cream">
                {signedMan(active.at2030.gross - active.at2030.grossNoAi)}
              </p>
            </div>
            <Pill tone={active.at2030.gross >= active.at2030.grossNoAi ? 'cyan' : 'amber'}>
              {active.at2030.gross >= active.at2030.grossNoAi ? 'AI가 플러스' : 'AI가 마이너스'}
            </Pill>
          </div>
        </div>

        <div className="glass rounded-3xl p-5">
          <p className="label-xs">HOW IT CHANGES</p>
          <h2 className="mt-1.5 text-[17px] font-black text-cream">내 일은 이렇게 바뀌어요</h2>
          <ul className="mt-4 space-y-3">
            {job.shifts.map((shift, index) => (
              <li key={shift} className="flex gap-3">
                <span className="num mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-white/10 text-[9.5px] font-black text-cyan/80">
                  {index + 1}
                </span>
                <span className="text-[12.5px] leading-relaxed text-cream/70">{shift}</span>
              </li>
            ))}
          </ul>

          <div className="mt-5 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
            <div className="flex items-baseline justify-between">
              <p className="text-[10.5px] font-bold text-dim">{horizon}년 내 업무의 재배분</p>
              <p className="num text-[10.5px] font-bold text-cream/60">
                {Math.round(displacement * 100) + Math.round(augmentation * 100)}% AI
              </p>
            </div>
            <div className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-white/[0.07]">
              <span
                className="h-full"
                style={{ width: `${displacement * 100}%`, background: '#ffc46b' }}
              />
              <span
                className="h-full"
                style={{ width: `${augmentation * 100}%`, background: '#6ef3ff' }}
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[9.5px] text-cream/45">
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-amber" />
                AI가 대신 {pct(displacement)}
              </span>
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan" />
                AI로 가속 {pct(augmentation)}
              </span>
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
                사람 몫 {pct(Math.max(0, 1 - displacement - augmentation))}
              </span>
            </div>
          </div>

          <p className="mt-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2.5 text-[10.5px] leading-relaxed text-cream/35">
            직군 노출도 {pct(job.exposure)} · 직군 기본 대체계수 {pct(job.displace)}(증강 미적용 · 2035 기준) ·
            내 2035 대체율 {pct(sim.ai.displacement2035)} · 증강계수 {job.augment.toFixed(2)}
          </p>
        </div>
      </section>

      <AdSlot className="mt-3" />

      {/* 2035 갈림길 */}
      <section className="mt-3 overflow-hidden rounded-3xl border border-violet/20 bg-gradient-to-br from-violet/[0.12] via-cyan/[0.06] to-transparent p-5 sm:p-6">
        <p className="label-xs">THE FORK · 2035</p>
        <h2 className="mt-2 text-[20px] font-black tracking-tight text-cream sm:text-[24px]">
          9년 뒤, 같은 나인데 격차는 이만큼
        </h2>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-void/40 px-4 py-3.5">
            <p className="text-[10.5px] font-bold text-violet">AI 레버리지 격차</p>
            <p className="num mt-1 text-[26px] font-black text-cream">
              {signedMan(sim.leverageGap2035)}
            </p>
            <p className="mt-1 text-[10.5px] text-cream/40">
              가속 vs 현재 유지 · 2035 순자산 차이 · 지금 AI 활용도 {pct(inputs.ai)} 기준
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-void/40 px-4 py-3.5">
            <p className="text-[10.5px] font-bold text-amber">리스크로 갈 경우</p>
            <p className="num mt-1 text-[26px] font-black text-cream">−{formatMan(downGap)}</p>
            <p className="mt-1 text-[10.5px] text-cream/40">
              현재 유지 대비 2035 순자산 감소
            </p>
          </div>
        </div>
        <p className="mt-3 text-[10.5px] leading-relaxed text-cream/30">
          세 시나리오는 확률 예측이 아니라 민감도 비교예요. B는 실행했을 때, C는 복합 악재가 겹쳤을 때를 보여줍니다.
        </p>
      </section>

      {/* Q&A */}
      <section className="mt-8">
        <SectionHeading
          eyebrow="TALK TO 2030"
          title="미래의 나에게 직접 물어보기"
          desc="내 입력값으로 계산된 답이 바로 돌아와요. 질문을 눌러도 되고, 직접 써도 돼요."
        />
        <div className="mt-4">
          <FutureChat sim={sim} persona={persona} />
        </div>
      </section>

      {/* 공유 */}
      <section className="mt-8">
        <SectionHeading
          eyebrow="SHARE"
          title="내 2030 카드 저장하기"
          desc="9:16은 스토리·릴스, 1:1은 스레드·카톡용이에요. 카드에는 재무 조언이 아니라는 문구가 함께 찍혀요."
        />
        <div className="mt-4 grid gap-4 sm:grid-cols-[190px_minmax(0,440px)] sm:items-center">
          <div className="relative mx-auto aspect-[9/16] w-[160px] overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-[#0b0e1c] via-[#101126] to-[#1a1030] p-3 sm:mx-0 sm:w-[190px]">
            <p className="text-[6.5px] font-bold tracking-[0.16em] text-cream/45">
              FUTURE TWIN 2030
            </p>
            <p className="mt-3 text-[20px]">{persona.emoji}</p>
            <p className="mt-1 text-[11px] font-black leading-tight text-cream">{persona.title}</p>
            <p className="mt-2 text-[6.5px] leading-relaxed text-cream/40">
              “{persona.line}”
            </p>
            <p className="mt-3 text-[6.5px] font-bold text-cream/45">2030 순자산</p>
            <p className="num text-[14px] font-black text-cream">{formatMan(active.at2030.netWorth)}</p>
            <p className="absolute bottom-2.5 left-3 text-[6px] font-bold text-cyan/80">
              future.trendtopichub.com
            </p>
          </div>

          <div className="flex flex-col justify-center gap-2">
            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleSave('story')}
                className="btn-ghost justify-between"
              >
                <span>9:16 카드 저장</span>
                <span className="text-[10px] text-dim">스토리</span>
              </button>
              <button
                type="button"
                onClick={() => handleSave('square')}
                className="btn-ghost justify-between"
              >
                <span>1:1 카드 저장</span>
                <span className="text-[10px] text-dim">피드</span>
              </button>
            </div>
            <button type="button" onClick={handleShare} className="btn-primary w-full">
              결과 이미지 공유하기
            </button>
            <button type="button" onClick={handleCopy} className="btn-ghost w-full">
              결과 링크 복사
            </button>
            <p className="text-[10px] leading-relaxed text-cream/35">
              링크 주소에는 나이·직군·연봉·저축·순자산 구간이 담겨요. 이름·연락처는 담기지 않아요.
            </p>
            <p className="text-[10.5px] leading-relaxed text-cream/30">
              받은 사람은 링크에서 바로 자기 2030 칭호를 확인할 수 있어요.
            </p>
          </div>
        </div>
      </section>

      {/* 신뢰도 */}
      <section className="mt-8">
        <details className="glass rounded-2xl px-4 py-3.5">
          <summary className="flex cursor-pointer list-none items-center justify-between text-[13px] font-bold text-cream/80">
            이 숫자는 얼마나 믿을 만해?
            <span className="text-dim">＋</span>
          </summary>
          <div className="mt-3 space-y-2 text-[11.5px] text-mist">
            {[
              ['2030 연봉', '●●●○○', '임금·물가는 공식 통계 기반, 개인 승진은 평균 가정'],
              ['2030 순자산', '●●●○○', '저축 습관은 입력값, 수익률은 가정'],
              ['2035 순자산', '●●○○○', '9년 복리라 수익률 1%p 차이가 크게 벌어짐'],
              ['AI 업무 대체율', '●●○○○', '연구마다 추정 폭이 크고 고용 감소 실증은 아직 제한적'],
            ].map(([label, dots, note]) => (
              <div key={label} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="font-bold text-cream/70">{label}</span>
                <span className="text-[10px] tracking-[0.15em] text-cyan/60">{dots}</span>
                <span className="w-full text-[10.5px] text-cream/35">{note}</span>
              </div>
            ))}
          </div>
        </details>

        <div className="mt-2 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5">
          <p className="text-[10.5px] leading-relaxed text-cream/35">
            <RichText
              text={
                '**재무 조언 아님.** 이 결과는 재무·투자·세무·법률 조언이 아니며 특정 상품을 권유하지 않습니다. 한국은행·고용노동부·국가데이터처 등의 공개 통계와 연구를 참고한 단순화된 가정으로 계산했고, 결혼·주거·출산·질병 같은 생애 사건은 넣지 않았습니다. 직군별 AI 계수와 시나리오 가정은 제작자가 정한 추정값이며 실제 소득·자산·고용을 예측하거나 보장하지 않습니다. 중요한 결정은 전문가와 상담하세요.'
              }
            />
          </p>
        </div>
      </section>

      {/* 크로스링크 */}
      <section className="mt-8">
        <SectionHeading eyebrow="NEXT" title="다음 숫자도 확인해 봐" />
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {DONATE_APPS.map((app) => (
            <a
              key={app.name}
              href={app.url}
              target="_blank"
              rel="noopener noreferrer"
              className="glass rounded-2xl p-4 transition hover:border-white/20"
            >
              <div className="flex items-center gap-2">
                <span className="text-[18px]">{app.emoji}</span>
                <span className="text-[12.5px] font-black text-cream">{app.name}</span>
                <span className="ml-auto rounded-full border border-white/10 px-1.5 py-0.5 text-[9px] font-bold text-cream/40">
                  {app.tag}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-mist">{app.desc}</p>
            </a>
          ))}
        </div>
        <Link to="/start" className="btn-primary mt-4 w-full">
          다른 조건으로 다시 시뮬레이션
        </Link>
      </section>

      {toast ? (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-white/15 bg-[#12141f]/95 px-4 py-2.5 text-[12px] font-bold text-cream shadow-2xl backdrop-blur"
        >
          {toast}
        </div>
      ) : null}
    </div>
  )
}
