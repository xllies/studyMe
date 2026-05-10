'use client'

import { useState } from 'react'
import Panel from '@/components/ui/Panel'
import type { AnnotationTextWidget } from '@/lib/types'

const colorMap: Record<string, string> = {
  accent: 'var(--accent)',
  concept: 'var(--concept)',
  connect: 'var(--connect)',
  success: 'var(--success)',
  danger: 'var(--danger)',
}

const softMap: Record<string, string> = {
  accent: 'var(--accent-soft)',
  concept: 'var(--concept-soft)',
  connect: 'var(--connect-soft)',
  success: 'var(--success-soft)',
  danger: 'var(--danger-soft)',
}

export default function AnnotationText({ config }: { config: AnnotationTextWidget['config'] }) {
  const { text, annotations } = config
  const [activeIdx, setActiveIdx] = useState<number | null>(null)

  const sorted = [...annotations].sort((a, b) => a.startIndex - b.startIndex)

  const segments: JSX.Element[] = []
  let cursor = 0

  sorted.forEach((ann, i) => {
    if (ann.startIndex > cursor) {
      segments.push(
        <span key={`plain-${cursor}`}>{text.slice(cursor, ann.startIndex)}</span>
      )
    }
    const isActive = activeIdx === i
    segments.push(
      <mark
        key={`ann-${i}`}
        onClick={() => setActiveIdx(isActive ? null : i)}
        className="cursor-pointer rounded-sm transition-all"
        style={{
          background: isActive ? softMap[ann.color] : 'transparent',
          color: colorMap[ann.color],
          borderBottom: `2px solid ${colorMap[ann.color]}`,
          padding: '0 1px',
        }}
      >
        {text.slice(ann.startIndex, ann.endIndex)}
      </mark>
    )
    cursor = ann.endIndex
  })

  if (cursor < text.length) {
    segments.push(<span key="plain-end">{text.slice(cursor)}</span>)
  }

  const active = activeIdx !== null ? sorted[activeIdx] : null

  return (
    <Panel label="Annotated text">
      <div className="flex flex-col gap-3">
        <p
          className="leading-relaxed text-[var(--text-base)] text-[var(--body)]"
          onClick={() => setActiveIdx(null)}
        >
          {segments}
        </p>
        {active && (
          <div
            className="rounded-[var(--radius-sm)] border p-3"
            style={{
              background: softMap[active.color],
              borderColor: colorMap[active.color] + '44',
            }}
          >
            <p className="tag mb-1" style={{ color: colorMap[active.color] }}>{active.label}</p>
            <p className="text-[var(--text-sm)] text-[var(--body)]">{active.explanation}</p>
          </div>
        )}
        {!active && (
          <p className="tag text-[var(--muted)] text-center">Click highlighted text to see explanation</p>
        )}
      </div>
    </Panel>
  )
}
