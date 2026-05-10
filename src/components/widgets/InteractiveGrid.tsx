'use client'

import { useState } from 'react'
import Panel from '@/components/ui/Panel'
import type { InteractiveGridWidget } from '@/lib/types'

export default function InteractiveGrid({ config }: { config: InteractiveGridWidget['config'] }) {
  const { rows, cols, data, headers, onCellClick, regionSize, readoutTemplate } = config
  const [active, setActive] = useState<{ r: number; c: number } | null>(null)

  function isHighlighted(r: number, c: number): boolean {
    if (!active) return false
    switch (onCellClick) {
      case 'highlight-row': return r === active.r
      case 'highlight-col': return c === active.c
      case 'highlight-row-col': return r === active.r || c === active.c
      case 'highlight-region': {
        if (!regionSize) return false
        const [rSize, cSize] = regionSize
        const regionR = Math.floor(active.r / rSize)
        const regionC = Math.floor(active.c / cSize)
        return Math.floor(r / rSize) === regionR && Math.floor(c / cSize) === regionC
      }
      case 'show-value': return r === active.r && c === active.c
    }
  }

  function isActive(r: number, c: number): boolean {
    return active?.r === r && active?.c === c
  }

  const readout = active && readoutTemplate
    ? readoutTemplate
        .replace('{row}', String(active.r + 1))
        .replace('{col}', String(active.c + 1))
        .replace('{value}', String(data[active.r]?.[active.c] ?? ''))
    : undefined

  const cellValue = active && onCellClick === 'show-value'
    ? String(data[active.r]?.[active.c] ?? '')
    : undefined

  return (
    <Panel label="Interactive grid">
      <div className="flex flex-col gap-3 overflow-x-auto">
        <table className="border-collapse text-center" style={{ fontSize: 'var(--text-sm)' }}>
          <thead>
            {headers?.cols && (
              <tr>
                {headers.rows && <th className="w-8" />}
                {headers.cols.map((h, i) => (
                  <th key={i} className="px-3 py-1 tag" style={{ color: 'var(--muted)' }}>{h}</th>
                ))}
              </tr>
            )}
          </thead>
          <tbody>
            {Array.from({ length: rows }, (_, r) => (
              <tr key={r}>
                {headers?.rows && (
                  <td className="pr-2 tag" style={{ color: 'var(--muted)' }}>{headers.rows[r]}</td>
                )}
                {Array.from({ length: cols }, (_, c) => {
                  const hi = isHighlighted(r, c)
                  const act = isActive(r, c)
                  return (
                    <td
                      key={c}
                      onClick={() => setActive(prev => (prev?.r === r && prev?.c === c) ? null : { r, c })}
                      className="cursor-pointer transition-all duration-150 select-none font-mono"
                      style={{
                        padding: '6px 10px',
                        border: '1px solid var(--border)',
                        borderRadius: 4,
                        background: act
                          ? 'var(--accent)'
                          : hi
                          ? 'var(--concept-soft)'
                          : 'var(--surface)',
                        color: act ? '#fff' : hi ? 'var(--concept)' : 'var(--ink)',
                        transform: act ? 'scale(1.08)' : 'none',
                        boxShadow: act ? '0 2px 8px var(--border-hi)' : 'none',
                        fontSize: 'var(--mono-base)',
                      }}
                    >
                      {data[r]?.[c] ?? ''}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
        {(cellValue || readout) && (
          <div
            className="rounded-[var(--radius-sm)] p-3 border border-[var(--border)]"
            style={{ background: 'var(--accent-soft)' }}
          >
            <span className="text-[var(--text-sm)] text-[var(--ink)]">
              {readout ?? `Value: ${cellValue}`}
            </span>
          </div>
        )}
      </div>
    </Panel>
  )
}
