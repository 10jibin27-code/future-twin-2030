import { useEffect, useRef, useState } from 'react'
import { QA_ITEMS, answerFor } from '../lib/qa'
import type { Persona } from '../lib/personas'
import type { Simulation } from '../lib/types'
import { RichText } from './ui'

interface Message {
  id: number
  from: 'me' | 'future'
  text: string
  source?: string
}

export default function FutureChat({
  sim,
  persona,
}: {
  sim: Simulation
  persona: Persona
}) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      from: 'future',
      text: `안녕. 나는 2030년의 너야. ${persona.emoji} ${persona.title}. 지금 네가 궁금한 거, 내가 다 겪어봤어. 뭐부터 물어볼래?`,
    },
  ])
  const [pending, setPending] = useState(false)
  const [input, setInput] = useState('')
  const endRef = useRef<HTMLDivElement | null>(null)
  const nextId = useRef(1)
  const timer = useRef<number | null>(null)

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current)
  }, [])

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [messages, pending])

  const ask = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || pending) return
    setMessages((list) => [...list, { id: nextId.current++, from: 'me', text: trimmed }])
    setInput('')
    setPending(true)
    timer.current = window.setTimeout(() => {
      const result = answerFor(trimmed, sim)
      setMessages((list) => [
        ...list,
        {
          id: nextId.current++,
          from: 'future',
          text: result.text,
          source: `시나리오 A 기준 추정치 · ${result.matched}`,
        },
      ])
      setPending(false)
    }, 620)
  }

  return (
    <div className="glass overflow-hidden rounded-3xl">
      <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="relative grid h-9 w-9 place-items-center rounded-full border border-cyan/25 bg-cyan/[0.08] text-[15px]">
            🔮
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-void bg-mint" />
          </span>
          <div>
            <p className="text-[12.5px] font-black text-cream">2030년의 나</p>
            <p className="text-[10px] text-dim">온라인 · 4년 뒤에서 접속 중</p>
          </div>
        </div>
        <span className="rounded-full border border-white/10 px-2 py-0.5 text-[9.5px] font-bold text-cream/40">
          규칙 기반 1:1
        </span>
      </div>

      <div className="max-h-[360px] space-y-3 overflow-y-auto px-3.5 py-4 sm:max-h-[420px]">
        {messages.map((message) =>
          message.from === 'future' ? (
            <div key={message.id} className="flex items-start gap-2">
              <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.05] text-[12px]">
                🔮
              </span>
              <div className="max-w-[85%] rounded-2xl rounded-tl-md border border-white/[0.08] bg-white/[0.05] px-3.5 py-2.5 sm:max-w-[520px]">
                <p className="text-[12.5px] leading-relaxed text-cream/85">
                  <RichText text={message.text} />
                </p>
                {message.source ? (
                  <p className="mt-1.5 text-[9.5px] text-cream/25">{message.source}</p>
                ) : null}
              </div>
            </div>
          ) : (
            <div key={message.id} className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-tr-md border border-violet/25 bg-violet/[0.13] px-3.5 py-2.5 sm:max-w-[520px]">
                <p className="text-[12.5px] leading-relaxed text-cream/90">{message.text}</p>
              </div>
            </div>
          ),
        )}

        {pending ? (
          <div className="flex items-start gap-2">
            <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.05] text-[12px]">
              🔮
            </span>
            <div className="flex items-center gap-1 rounded-2xl rounded-tl-md border border-white/[0.08] bg-white/[0.05] px-3.5 py-3">
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className="h-1.5 w-1.5 animate-pulse rounded-full bg-cream/50"
                  style={{ animationDelay: `${dot * 140}ms` }}
                />
              ))}
            </div>
          </div>
        ) : null}
        <div ref={endRef} />
      </div>

      <div className="border-t border-white/[0.07] px-3 py-3">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible">
          {QA_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => ask(item.question)}
              disabled={pending}
              className="chip shrink-0 whitespace-nowrap disabled:opacity-40"
            >
              {item.question}
            </button>
          ))}
        </div>
        <form
          className="mt-1 flex items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            ask(input)
          }}
        >
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="미래의 나에게 직접 물어보기"
            aria-label="미래의 나에게 질문"
            className="h-11 flex-1 rounded-xl border border-white/10 bg-void/50 px-3.5 text-[12.5px] text-cream placeholder:text-cream/25 focus:border-cyan/45 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || pending}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-cyan to-violet text-[15px] font-black text-void transition disabled:opacity-30"
            aria-label="질문 보내기"
          >
            ↑
          </button>
        </form>
        <p className="mt-1.5 text-[9.5px] leading-relaxed text-cream/25">
          미리 정해진 규칙과 내 시뮬레이션 값으로 답해요. 특정 종목·상품을 권하지 않습니다.
        </p>
      </div>
    </div>
  )
}
