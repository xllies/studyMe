'use client'

import { useState } from 'react'
import Panel from '@/components/ui/Panel'
import type { LabeledDiagramWidget } from '@/lib/types'

export default function LabeledDiagram({ config }: { config: LabeledDiagramWidget['config'] }) {
  const { svg, hotspots, width, height } = config
  const [activeId, setActiveId] = useState<string | null>(null)
  const active = hotspots.find(h => h.id === activeId)

  return (
    <Panel label="Diagram">
      <div className="flex flex-col gap-3">
        <div
          className="relative rounded-[var(--radius-sm)] overflow-hidden border border-[var(--border)]"
          style={{ width: '100%', aspectRatio: width && height ? `${width}/${height}` : '4/3' }}
        >
          <div
            className="absolute inset-0 w-full h-full"
            dangerouslySetInnerHTML={{ __html: svg }}
            style={{ display: 'block' }}
          />
          {hotspots.map(h => (
            <button
              key={h.id}
              onClick={() => setActiveId(activeId === h.id ? null : h.id)}
              className="absolute flex items-center justify-center w-6 h-6 rounded-full border-2 text-[10px] font-bold transition-all cursor-pointer"
              style={{
                left: `${h.x}%`,
                top: `${h.y}%`,
                transform: 'translate(-50%, -50%)',
                background: activeId === h.id ? 'var(--accent)' : 'var(--surface)',
                borderColor: 'var(--accent)',
                color: activeId === h.id ? '#fff' : 'var(--accent)',
                zIndex: 10,
                animation: activeId === h.id ? 'pulse 2s infinite' : 'none',
              }}
              aria-label={h.label}
            >
              {hotspots.indexOf(h) + 1}
            </button>
          ))}
        </div>
        {active ? (
          <div
            className="rounded-[var(--radius-sm)] border border-[var(--border)] p-3"
            style={{ background: 'var(--concept-soft)' }}
          >
            <p className="font-semibold text-[var(--text-sm)]" style={{ color: 'var(--concept)' }}>
              {active.label}
            </p>
            <p className="text-[var(--text-sm)] text-[var(--body)] mt-1">{active.description}</p>
          </div>
        ) : (
          <p className="tag text-[var(--muted)] text-center">Click a numbered dot to learn more</p>
        )}
      </div>
    </Panel>
  )
}
