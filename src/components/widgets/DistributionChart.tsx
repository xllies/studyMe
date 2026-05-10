'use client'

import { useState, useMemo, useCallback } from 'react'
import Panel from '@/components/ui/Panel'
import HUDBox from '@/components/ui/HUDBox'
import type { DistributionChartWidget } from '@/lib/types'

const W = 400
const H = 180
const PAD_X = 30
const PAD_Y = 20

function normalPDF(x: number, mean: number, std: number): number {
  const z = (x - mean) / std
  return Math.exp(-0.5 * z * z) / (std * Math.sqrt(2 * Math.PI))
}

function erf(x: number): number {
  const t = 1 / (1 + 0.3275911 * Math.abs(x))
  const poly = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))))
  const val = 1 - poly * Math.exp(-x * x)
  return x >= 0 ? val : -val
}

function normalCDF(x: number, mean: number, std: number): number {
  return 0.5 * (1 + erf((x - mean) / (std * Math.sqrt(2))))
}

export default function DistributionChart({ config }: { config: DistributionChartWidget['config'] }) {
  const { distribution, params, defaultQ, showAreas = true, labels } = config
  const [q, setQ] = useState(defaultQ)

  const { xMin, xMax, points, qNorm, paValue, pValue } = useMemo(() => {
    let xMin = 0, xMax = 1

    if (distribution === 'normal') {
      const mean = params.mean ?? 0
      const std = params.std ?? 1
      xMin = mean - 4 * std
      xMax = mean + 4 * std
    } else if (distribution === 'uniform') {
      xMin = params.min ?? 0
      xMax = params.max ?? 1
    } else {
      const keys = Object.keys(params).map(Number).sort((a, b) => a - b)
      if (keys.length > 0) { xMin = keys[0]; xMax = keys[keys.length - 1] }
    }

    const steps = 200
    const pts: { x: number; y: number }[] = []
    let maxY = 0

    for (let i = 0; i <= steps; i++) {
      const x = xMin + (i / steps) * (xMax - xMin)
      let y = 0
      if (distribution === 'normal') {
        y = normalPDF(x, params.mean ?? 0, params.std ?? 1)
      } else if (distribution === 'uniform') {
        y = (x >= (params.min ?? 0) && x <= (params.max ?? 1))
          ? 1 / ((params.max ?? 1) - (params.min ?? 0))
          : 0
      }
      pts.push({ x, y })
      if (y > maxY) maxY = y
    }

    const toSvgX = (x: number) => PAD_X + ((x - xMin) / (xMax - xMin)) * (W - 2 * PAD_X)
    const toSvgY = (y: number) => H - PAD_Y - (y / (maxY || 1)) * (H - 2 * PAD_Y)

    const qNorm = toSvgX(Math.max(xMin, Math.min(xMax, q)))

    let paValue = 0, pValue = 1
    if (distribution === 'normal') {
      paValue = normalCDF(q, params.mean ?? 0, params.std ?? 1)
      pValue = 1 - paValue
    } else if (distribution === 'uniform') {
      const mn = params.min ?? 0, mx = params.max ?? 1
      paValue = Math.max(0, Math.min(1, (q - mn) / (mx - mn)))
      pValue = 1 - paValue
    }

    return { xMin, xMax, points: pts, maxY, qNorm, paValue, pValue, toSvgX, toSvgY }
  }, [distribution, params, q])

  const { toSvgX, toSvgY, maxY } = useMemo(() => {
    let xMin = 0, xMax = 1
    if (distribution === 'normal') {
      const mean = params.mean ?? 0; const std = params.std ?? 1
      xMin = mean - 4 * std; xMax = mean + 4 * std
    } else if (distribution === 'uniform') {
      xMin = params.min ?? 0; xMax = params.max ?? 1
    }
    const steps = 200
    let maxY = 0
    for (let i = 0; i <= steps; i++) {
      const x = xMin + (i / steps) * (xMax - xMin)
      if (distribution === 'normal') {
        const y = normalPDF(x, params.mean ?? 0, params.std ?? 1)
        if (y > maxY) maxY = y
      } else if (distribution === 'uniform') {
        const denom = (params.max ?? 1) - (params.min ?? 0)
        maxY = denom > 0 ? 1 / denom : 1
      }
    }
    return {
      toSvgX: (x: number) => PAD_X + ((x - xMin) / (xMax - xMin)) * (W - 2 * PAD_X),
      toSvgY: (y: number) => H - PAD_Y - (y / (maxY || 1)) * (H - 2 * PAD_Y),
      maxY,
      xMin, xMax
    }
  }, [distribution, params])

  const linePath = points.map((p, i) =>
    `${i === 0 ? 'M' : 'L'}${toSvgX(p.x).toFixed(1)},${toSvgY(p.y).toFixed(1)}`
  ).join(' ')

  const qClamped = Math.max(points[0]?.x ?? 0, Math.min(points[points.length - 1]?.x ?? 1, q))

  const leftPath = [
    `M${toSvgX(points[0]?.x ?? 0)},${toSvgY(0)}`,
    ...points.filter(p => p.x <= qClamped).map(p => `L${toSvgX(p.x).toFixed(1)},${toSvgY(p.y).toFixed(1)}`),
    `L${qNorm},${toSvgY(0)}`,
    'Z',
  ].join(' ')

  const rightPath = [
    `M${qNorm},${toSvgY(0)}`,
    ...points.filter(p => p.x >= qClamped).map(p => `L${toSvgX(p.x).toFixed(1)},${toSvgY(p.y).toFixed(1)}`),
    `L${toSvgX(points[points.length - 1]?.x ?? 1)},${toSvgY(0)}`,
    'Z',
  ].join(' ')

  return (
    <Panel label="Distribution">
      <div className="flex flex-col gap-4">
        <div className="relative overflow-x-auto">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ minHeight: 150 }}>
            {showAreas && <path d={leftPath} fill="var(--success)" opacity={0.3} />}
            {showAreas && <path d={rightPath} fill="var(--danger)" opacity={0.3} />}
            <path d={linePath} fill="none" stroke="var(--concept)" strokeWidth={2.5} />
            <line x1={qNorm} y1={PAD_Y} x2={qNorm} y2={H - PAD_Y}
              stroke="var(--accent)" strokeWidth={2} strokeDasharray="4,3" />
            <line x1={PAD_X} y1={H - PAD_Y} x2={W - PAD_X} y2={H - PAD_Y}
              stroke="var(--border-hi)" strokeWidth={1} />
            {labels?.left && (
              <text x={PAD_X + 4} y={PAD_Y + 12} fontSize={9} fill="var(--success)">{labels.left}</text>
            )}
            {labels?.right && (
              <text x={W - PAD_X - 4} y={PAD_Y + 12} fontSize={9} fill="var(--danger)" textAnchor="end">{labels.right}</text>
            )}
          </svg>
        </div>
        <input
          type="range"
          min={points[0]?.x ?? 0}
          max={points[points.length - 1]?.x ?? 1}
          step={(((points[points.length - 1]?.x ?? 1) - (points[0]?.x ?? 0)) / 200)}
          value={q}
          onChange={e => setQ(Number(e.target.value))}
          className="w-full"
        />
        <div className="grid grid-cols-3 gap-2">
          <HUDBox label={labels?.left ?? 'P(X ≤ Q)'} value={paValue.toFixed(4)} color="success" />
          <HUDBox label="Q*" value={q.toFixed(2)} color="accent" />
          <HUDBox label={labels?.right ?? 'P(X > Q)'} value={pValue.toFixed(4)} color="danger" />
        </div>
      </div>
    </Panel>
  )
}
