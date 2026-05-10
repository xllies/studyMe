'use client'

import { useState, useMemo } from 'react'
import Panel from '@/components/ui/Panel'
import type { XYGraphWidget } from '@/lib/types'

const W = 400
const H = 300
const PAD = 40

function toSVG(val: number, range: [number, number], size: number, pad: number) {
  const ratio = (val - range[0]) / (range[1] - range[0])
  return pad + ratio * (size - 2 * pad)
}

function toSVGX(x: number, xRange: [number, number]) {
  return toSVG(x, xRange, W, PAD)
}

function toSVGY(y: number, yRange: [number, number]) {
  return H - toSVG(y, yRange, H, PAD)
}

const colorVars: Record<string, string> = {
  concept: 'var(--concept)',
  connect: 'var(--connect)',
  accent: 'var(--accent)',
}

export default function XYGraph({ config }: { config: XYGraphWidget['config'] }) {
  const { xRange, yRange, lines = [], points = [], showIntersection, xLabel, yLabel } = config
  const [adjustedSlopes, setAdjustedSlopes] = useState<Record<number, number>>({})

  const xTicks = useMemo(() => {
    const step = Math.ceil((xRange[1] - xRange[0]) / 8)
    const ticks = []
    for (let x = Math.ceil(xRange[0]); x <= xRange[1]; x += step) ticks.push(x)
    return ticks
  }, [xRange])

  const yTicks = useMemo(() => {
    const step = Math.ceil((yRange[1] - yRange[0]) / 6)
    const ticks = []
    for (let y = Math.ceil(yRange[0]); y <= yRange[1]; y += step) ticks.push(y)
    return ticks
  }, [yRange])

  const intersection = useMemo(() => {
    if (!showIntersection || lines.length < 2) return null
    const a = { ...lines[0], slope: adjustedSlopes[0] ?? lines[0].slope }
    const b = { ...lines[1], slope: adjustedSlopes[1] ?? lines[1].slope }
    if (a.slope === b.slope) return null
    const x = (b.yIntercept - a.yIntercept) / (a.slope - b.slope)
    const y = a.slope * x + a.yIntercept
    if (x < xRange[0] || x > xRange[1] || y < yRange[0] || y > yRange[1]) return null
    return { x, y }
  }, [showIntersection, lines, adjustedSlopes, xRange, yRange])

  const adjustableLines = lines.filter(l => l.adjustable)

  return (
    <Panel label="Graph">
      <div className="flex flex-col gap-3">
        <div className="relative overflow-x-auto">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full max-w-full"
            style={{ minHeight: 200 }}
          >
            {/* Grid */}
            {xTicks.map(x => (
              <line
                key={x}
                x1={toSVGX(x, xRange)} y1={PAD}
                x2={toSVGX(x, xRange)} y2={H - PAD}
                stroke="var(--border)" strokeWidth={1}
              />
            ))}
            {yTicks.map(y => (
              <line
                key={y}
                x1={PAD} y1={toSVGY(y, yRange)}
                x2={W - PAD} y2={toSVGY(y, yRange)}
                stroke="var(--border)" strokeWidth={1}
              />
            ))}
            {/* Axes */}
            <line x1={PAD} y1={toSVGY(0, yRange)} x2={W - PAD} y2={toSVGY(0, yRange)} stroke="var(--border-hi)" strokeWidth={1.5} />
            <line x1={toSVGX(0, xRange)} y1={PAD} x2={toSVGX(0, xRange)} y2={H - PAD} stroke="var(--border-hi)" strokeWidth={1.5} />
            {/* X tick labels */}
            {xTicks.map(x => (
              <text key={x} x={toSVGX(x, xRange)} y={H - PAD + 14} textAnchor="middle" fontSize={9} fill="var(--muted)">{x}</text>
            ))}
            {/* Y tick labels */}
            {yTicks.map(y => (
              <text key={y} x={PAD - 6} y={toSVGY(y, yRange) + 3} textAnchor="end" fontSize={9} fill="var(--muted)">{y}</text>
            ))}
            {/* Axis labels */}
            {xLabel && <text x={W - PAD + 4} y={toSVGY(0, yRange) + 4} fontSize={10} fill="var(--muted)">{xLabel}</text>}
            {yLabel && <text x={toSVGX(0, xRange) - 4} y={PAD - 6} textAnchor="middle" fontSize={10} fill="var(--muted)">{yLabel}</text>}
            {/* Lines */}
            {lines.map((line, i) => {
              const slope = adjustedSlopes[i] ?? line.slope
              const x1 = xRange[0], x2 = xRange[1]
              const y1 = slope * x1 + line.yIntercept
              const y2 = slope * x2 + line.yIntercept
              return (
                <g key={i}>
                  <line
                    x1={toSVGX(x1, xRange)} y1={toSVGY(y1, yRange)}
                    x2={toSVGX(x2, xRange)} y2={toSVGY(y2, yRange)}
                    stroke={colorVars[line.color] ?? 'var(--concept)'}
                    strokeWidth={2}
                  />
                  {line.label && (
                    <text
                      x={toSVGX(x2, xRange) - 4}
                      y={toSVGY(y2, yRange) - 6}
                      fontSize={9}
                      fill={colorVars[line.color] ?? 'var(--concept)'}
                      textAnchor="end"
                    >
                      {line.label}
                    </text>
                  )}
                </g>
              )
            })}
            {/* Points */}
            {points.map((p, i) => (
              <circle
                key={i}
                cx={toSVGX(p.x, xRange)}
                cy={toSVGY(p.y, yRange)}
                r={5}
                fill={colorVars[p.color ?? 'accent'] ?? 'var(--accent)'}
              />
            ))}
            {/* Intersection */}
            {intersection && (
              <circle
                cx={toSVGX(intersection.x, xRange)}
                cy={toSVGY(intersection.y, yRange)}
                r={6}
                fill="var(--accent)"
                opacity={0.9}
              >
                <animate attributeName="r" values="5;8;5" dur="2s" repeatCount="indefinite" />
              </circle>
            )}
          </svg>
        </div>
        {adjustableLines.map((line, i) => (
          <SliderRowInline
            key={i}
            label={`Slope of ${line.label ?? `line ${i + 1}`}`}
            min={-5}
            max={5}
            step={0.1}
            value={adjustedSlopes[i] ?? line.slope}
            onChange={v => setAdjustedSlopes(prev => ({ ...prev, [i]: v }))}
          />
        ))}
      </div>
    </Panel>
  )
}

function SliderRowInline({ label, min, max, step, value, onChange }: {
  label: string; min: number; max: number; step: number; value: number; onChange: (v: number) => void
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-[var(--text-sm)] text-[var(--muted)] whitespace-nowrap">{label}</span>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="flex-1" />
      <span className="font-mono text-[var(--mono-base)] text-[var(--accent)] w-8 text-right">{value}</span>
    </div>
  )
}
