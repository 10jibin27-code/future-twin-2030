import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  AGE_OPTIONS,
  AI_OPTIONS,
  JOBS,
  NET_OPTIONS,
  NET_WORTH_OPTIONS,
  SAVE_OPTIONS,
  SIDE_OPTIONS,
  VALUES,
} from '../lib/constants'
import { DEFAULT_INPUTS, hasInputParams, inputsFromSearch, inputsToQuery } from '../lib/share'
import type { Inputs, JobId, ValueId } from '../lib/types'

interface Choice {
  key: string
  label: string
  note?: string
  onPick: (draft: Inputs) => Inputs
}

interface Step {
  id: string
  eyebrow: string
  question: string
  hint?: string
  choices: Choice[]
  wide?: boolean
}

const STEPS: Step[] = [
  {
    id: 'age',
    eyebrow: '01 / 나이',
    question: '지금 몇 살이야?',
    hint: '나이 구간을 고르면 구간 대표 나이(예: 29~31세 → 30세)로 계산하고, 결과에 기준 나이를 표시해요.',
    choices: AGE_OPTIONS.map((option) => ({
      key: String(option.value),
      label: option.label,
      onPick: (draft) => ({ ...draft, age: option.value }),
    })),
  },
  {
    id: 'job',
    eyebrow: '02 / 직군',
    question: '어떤 일을 해?',
    hint: 'AI 노출도와 증강 계수가 직군마다 달라요.',
    wide: true,
    choices: (Object.keys(JOBS) as JobId[]).map((id) => ({
      key: id,
      label: JOBS[id].label,
      note: JOBS[id].examples,
      onPick: (draft) => ({ ...draft, job: id }),
    })),
  },
  {
    id: 'net',
    eyebrow: '03 / 월 실수령',
    question: '한 달 실수령액은?',
    hint: '세후 통장에 들어오는 금액이에요.',
    choices: NET_OPTIONS.map((option) => ({
      key: String(option.value),
      label: option.label,
      onPick: (draft) => ({ ...draft, net: option.value }),
    })),
  },
  {
    id: 'save',
    eyebrow: '04 / 저축',
    question: '매달 저축·투자하는 돈은?',
    hint: '적금·주식·연금까지 합쳐서. 못 해도 괜찮아요.',
    choices: SAVE_OPTIONS.map((option) => ({
      key: String(option.value),
      label: option.label,
      onPick: (draft) => ({ ...draft, save: option.value }),
    })),
  },
  {
    id: 'netWorth',
    eyebrow: '05 / 순자산',
    question: '지금 모아둔 돈은?',
    hint: '자산에서 빚을 뺀 값이에요. 대략이면 충분해요.',
    choices: NET_WORTH_OPTIONS.map((option) => ({
      key: String(option.value),
      label: option.label,
      onPick: (draft) => ({ ...draft, netWorth: option.value }),
    })),
  },
  {
    id: 'ai',
    eyebrow: '06 / AI 활용',
    question: '업무에 AI 얼마나 써?',
    hint: '같은 직군이라도 활용도에 따라 갈림길이 달라져요.',
    choices: AI_OPTIONS.map((option) => ({
      key: String(option.value),
      label: option.label,
      note: option.note,
      onPick: (draft) => ({ ...draft, ai: option.value }),
    })),
  },
  {
    id: 'side',
    eyebrow: '07 / 사이드',
    question: '사이드 프로젝트는?',
    hint: '부업이 있으면 2035년 시나리오가 크게 달라져요.',
    choices: SIDE_OPTIONS.map((option) => ({
      key: String(option.value),
      label: option.label,
      note: option.note,
      onPick: (draft) => ({
        ...draft,
        side: option.value,
        sideIncome: option.income,
      }),
    })),
  },
  {
    id: 'value',
    eyebrow: '08 / 가치관',
    question: '인생에서 제일 중요한 건?',
    hint: '저축 성향과 투자 기대수익률에 반영돼요.',
    choices: (Object.keys(VALUES) as ValueId[]).map((id) => ({
      key: id,
      label: `${VALUES[id].emoji} ${VALUES[id].label}`,
      note: VALUES[id].line,
      onPick: (draft) => ({ ...draft, value: id }),
    })),
  },
]

const RUNNING_LINES = [
  '2026~2035년 임금·물가 경로를 세우는 중',
  '직군별 AI 대체·증강 계수를 불러오는 중',
  '시나리오 3종의 순자산을 굴리는 중',
  '2030년의 나를 깨우는 중',
]

function currentChoice(step: Step, draft: Inputs): string | null {
  switch (step.id) {
    case 'age':
      return String(draft.age)
    case 'job':
      return draft.job
    case 'net':
      return String(draft.net)
    case 'save':
      return String(draft.save)
    case 'netWorth':
      return String(draft.netWorth)
    case 'ai':
      return String(draft.ai)
    case 'side':
      return String(draft.side)
    case 'value':
      return draft.value
    default:
      return null
  }
}

export default function Start() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const initial = hasInputParams(params.toString())
    ? inputsFromSearch(params.toString())
    : { ...DEFAULT_INPUTS }
  const prefilled = hasInputParams(params.toString())
  const [stepIndex, setStepIndex] = useState(0)
  const [draft, setDraft] = useState<Inputs>(initial)
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [running, setRunning] = useState(false)
  const [runLine, setRunLine] = useState(0)
  const timer = useRef<number | null>(null)

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current)
  }, [])

  useEffect(() => {
    if (!running) return
    const interval = window.setInterval(() => {
      setRunLine((line) => Math.min(RUNNING_LINES.length - 1, line + 1))
    }, 480)
    return () => window.clearInterval(interval)
  }, [running])

  const step = STEPS[stepIndex]
  const selected = prefilled || touched[step.id] ? currentChoice(step, draft) : null

  const pick = (choice: Choice) => {
    const next = choice.onPick(draft)
    setDraft(next)
    setTouched((map) => ({ ...map, [step.id]: true }))
    if (stepIndex < STEPS.length - 1) {
      if (timer.current) window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => {
        setStepIndex((index) => Math.min(STEPS.length - 1, index + 1))
      }, 190)
    }
  }

  const finish = () => {
    const safe: Inputs = {
      ...draft,
      save: Math.min(draft.save, Math.round(draft.net * 0.9)),
    }
    setRunning(true)
    timer.current = window.setTimeout(() => {
      navigate(`/result?${inputsToQuery(safe)}`)
    }, 2100)
  }

  if (running) {
    return (
      <div className="mx-auto flex min-h-[76dvh] w-full max-w-[560px] flex-col items-center justify-center px-5">
        <div className="relative grid h-24 w-24 place-items-center">
          <span className="absolute inset-0 animate-ping rounded-full border border-cyan/30" />
          <span className="absolute inset-3 rounded-full border border-violet/40" />
          <span className="relative text-[34px]">🔮</span>
        </div>
        <p className="mt-7 text-[17px] font-black tracking-tight text-cream">
          2030년의 당신을 찾는 중
        </p>
        <p className="mt-1.5 text-[12px] text-dim">잠깐만, 4년을 굴려볼게요</p>

        <div className="mt-7 w-full space-y-2.5">
          {RUNNING_LINES.map((line, index) => {
            const done = index < runLine
            const active = index === runLine
            return (
              <div
                key={line}
                className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-[11.5px] transition ${
                  done
                    ? 'border-mint/25 bg-mint/[0.06] text-cream/70'
                    : active
                      ? 'border-cyan/30 bg-cyan/[0.07] text-cream'
                      : 'border-white/[0.06] bg-white/[0.02] text-cream/30'
                }`}
              >
                <span className="w-3.5 text-center">
                  {done ? '✓' : active ? <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-cyan" /> : '·'}
                </span>
                {line}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const progress = ((stepIndex + 1) / STEPS.length) * 100

  return (
    <div className="mx-auto w-full max-w-[620px] px-5 pb-16 pt-6">
      {/* progress */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setStepIndex((index) => Math.max(0, index - 1))}
          disabled={stepIndex === 0}
          className="grid h-8 w-8 place-items-center rounded-full border border-white/10 text-[13px] text-cream/60 transition enabled:hover:border-white/25 disabled:opacity-25"
          aria-label="이전 질문"
        >
          ←
        </button>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan via-[#a9b7ff] to-[#d8a8ff] transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="num w-10 text-right text-[11px] font-bold text-dim">
          {stepIndex + 1}/{STEPS.length}
        </span>
      </div>

      <div key={step.id} className="rise mt-8">
        <p className="label-xs">{step.eyebrow}</p>
        <h1 className="mt-2 text-[26px] font-black leading-tight tracking-[-0.03em] text-cream sm:text-[30px]">
          {step.question}
        </h1>
        {step.hint ? <p className="mt-2 text-[12.5px] text-mist">{step.hint}</p> : null}

        <div
          className={`mt-6 grid gap-2 ${step.wide ? 'grid-cols-2' : 'grid-cols-1'}`}
        >
          {step.choices.map((choice) => {
            const on = selected === choice.key
            return (
              <button
                key={choice.key}
                type="button"
                onClick={() => pick(choice)}
                aria-pressed={on}
                className={`opt ${on ? 'opt-on' : 'hover:border-white/20'}`}
              >
                <span
                  className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[10px] ${
                    on
                      ? 'border-cyan bg-cyan text-void'
                      : 'border-white/20 text-transparent'
                  }`}
                >
                  ✓
                </span>
                <span className="min-w-0">
                  <span className="block text-[14px] font-bold text-cream/90">
                    {choice.label}
                  </span>
                  {choice.note ? (
                    <span className="mt-0.5 block text-[11px] text-dim">{choice.note}</span>
                  ) : null}
                </span>
              </button>
            )
          })}
        </div>

        {stepIndex === STEPS.length - 1 ? (
          <>
            <p className="mt-6 text-center text-[12px] text-mist">
              마지막 질문이에요. 위에서 하나 고른 뒤 아래 버튼을 누르면 결과가 나와요
            </p>
          <button
            type="button"
            onClick={finish}
            disabled={!selected}
            className="btn-primary mt-3 w-full disabled:opacity-40"
          >
            미래의 나 만나기
            <span aria-hidden="true">→</span>
          </button>
          </>
        ) : (
          <p className="mt-7 text-center text-[11px] text-dim">
            고르면 다음 질문으로 넘어가요
          </p>
        )}

        <p className="mt-6 text-center text-[10.5px] leading-relaxed text-cream/25">
          입력값은 서버로 보내지 않고 이 기기 안에서만 계산돼요.
        </p>
      </div>
    </div>
  )
}
