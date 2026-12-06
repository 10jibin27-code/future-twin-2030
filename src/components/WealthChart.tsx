import { useId } from 'react'
import { SCENARIOS } from '../lib/constants'
import { shortMan } from '../lib/format'
import type { ScenarioId, Simulation } from '../lib/types'

const W = 720
const H = 280
const PAD = { top: 18, right: 16, bottom: 30, left: 44 }

export default function WealthChart({
  sim,
  active,
  highlight,
}: {
  sim: Simulation
  active: ScenarioId
  highlight: number
}) {
  const uid = useId().replace(/[:]/g, '')
  const ids: ScenarioId[] = ['A', 'B', 'C']
  const series = ids.map((id) => sim.scenarios[id].series)

  const values = series.flatMap((points) => points.map((point) => point.netWorth))
  const max = Math.max(...values, 0)
  const min = Math.min(...values, 0)
  const span = Math.max(1, max - min)

  const x = (index: number) =>
    PAD.left +
    (index / (series[0].length - 1)) * (W - PAD.left - PAD.right)
  const y = (value: number) =>
    PAD.top + (1 - (value - min) / span) * (H - PAD.top - PAD.bottom)

  const path = (points: Array<{ netWorth: number }>) =>
    points.map((point, index) => `${index === 0 ? 'M' : 'L'}${x(index).toFixed(1)},${y(point.netWorth).toFixed(1)}`).join(' ')

  const areaA = `${path(series[0])} L${x(9).toFixed(1)},${y(min).toFixed(1)} L${x(0).toFixed(1)},${y(min).toFixed(1)} Z`
  const highlightIndex = highlight - 2026

  const ticks = [0, 0.5, 1].map((ratio) => min + span * ratio)

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3">
          {ids.map((id) => (
            <span key={id} className="flex items-center gap-1.5 text-[10.5px] font-bold text-cream/60">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: SCENARIOS[id].color, opacity: id === active ? 1 : 0.45 }}
              />
              {SCENARIOS[id].name}
            </span>
          ))}
        </div>
        <span className="text-[10px] text-dim">단위: 만 원 · 2026~2035</span>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-2 w-full"
        role="img"
        aria-label="시나리오별 2026~2035년 예상 순자산 추이"
      >
        <defs>
          <linearGradient id={`${uid}-area`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6ef3ff" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#6ef3ff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${uid}-line`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6ef3ff" />
            <stop offset="100%" stopColor="#a9b7ff" />
          </linearGradient>
        </defs>

        {ticks.map((tick, index) => (
          <g key={index}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={y(tick)}
              y2={y(tick)}
              stroke="rgba(255,255,255,0.07)"
              strokeDasharray="3 5"
            />
            <text
              x={PAD.left - 8}
              y={y(tick) + 3.5}
              textAnchor="end"
              fontSize="10"
              fill="rgba(155,163,189,0.65)"
            >
              {tick === 0 ? '0' : shortMan(tick)}
            </text>
          </g>
        ))}

        {/* 2030 기준선 */}
        <line
          x1={x(4)}
          x2={x(4)}
          y1={PAD.top}
          y2={H - PAD.bottom}
          stroke="rgba(255,255,255,0.16)"
          strokeDasharray="2 4"
        />
        <text x={x(4) + 5} y={PAD.top + 9} fontSize="9.5" fill="rgba(255,255,255,0.4)">
          2030
        </text>

        <path d={areaA} fill={`url(#${uid}-area)`} opacity={active === 'A' ? 1 : 0.35} />

        {ids.map((id) => (
          <path
            key={id}
            d={path(sim.scenarios[id].series)}
            fill="none"
            stroke={id === 'A' ? `url(#${uid}-line)` : SCENARIOS[id].color}
            strokeWidth={id === active ? 3 : 1.8}
            strokeOpacity={id === active ? 1 : 0.45}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={id === 'C' ? '5 4' : undefined}
          />
        ))}

        {ids.map((id) => (
          <circle
            key={id}
            cx={x(highlightIndex)}
            cy={y(sim.scenarios[id].series[highlightIndex].netWorth)}
            r={id === active ? 4.5 : 3}
            fill="#07080f"
            stroke={SCENARIOS[id].color}
            strokeWidth={id === active ? 2.5 : 1.5}
            opacity={id === active ? 1 : 0.5}
          />
        ))}

        {[0, 2, 4, 6, 8, 9].map((index) => (
          <text
            key={index}
            x={x(index)}
            y={H - 8}
            textAnchor="middle"
            fontSize="10"
            fill="rgba(155,163,189,0.6)"
          >
            {2026 + index}
          </text>
        ))}
      </svg>
    </div>
  )
}
