import type { ReactNode } from 'react'

/** **굵게** 표기를 살린다. */
export function RichText({ text, className }: { text: string; className?: string }) {
  const parts = text.split('**')
  return (
    <span className={className}>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <strong key={index} className="font-black text-cream">
            {part}
          </strong>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </span>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  desc,
  right,
}: {
  eyebrow?: string
  title: string
  desc?: ReactNode
  right?: ReactNode
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        {eyebrow ? <p className="label-xs">{eyebrow}</p> : null}
        <h2 className="mt-1.5 text-[19px] font-black tracking-tight text-cream sm:text-[22px]">
          {title}
        </h2>
        {desc ? (
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-mist">{desc}</p>
        ) : null}
      </div>
      {right}
    </div>
  )
}

export function Bar({
  label,
  value,
  color = '#6ef3ff',
  caption,
}: {
  label: string
  value: number
  color?: string
  caption?: string
}) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100)
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[12px] font-bold text-cream/75">{label}</span>
        <span className="num text-[15px] font-black" style={{ color }}>
          {percent}%
        </span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/[0.07]">
        <div
          className="h-full rounded-full transition-[width] duration-700 ease-out"
          style={{
            width: `${percent}%`,
            background: `linear-gradient(90deg, ${color}88, ${color})`,
          }}
        />
      </div>
      {caption ? <p className="mt-1 text-[10.5px] text-dim">{caption}</p> : null}
    </div>
  )
}

export function Pill({
  children,
  tone = 'default',
}: {
  children: ReactNode
  tone?: 'default' | 'cyan' | 'violet' | 'amber'
}) {
  const tones: Record<string, string> = {
    default: 'border-white/10 text-cream/60',
    cyan: 'border-cyan/30 bg-cyan/10 text-cyan',
    violet: 'border-violet/30 bg-violet/10 text-violet',
    amber: 'border-amber/30 bg-amber/10 text-amber',
  }
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10.5px] font-bold ${tones[tone]}`}
    >
      {children}
    </span>
  )
}
