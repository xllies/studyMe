'use client'

import { useState } from 'react'
import Panel from '@/components/ui/Panel'
import type { DragSortWidget } from '@/lib/types'

const colorVars: Record<string, string> = {
  accent: 'var(--accent)',
  concept: 'var(--concept)',
  connect: 'var(--connect)',
  success: 'var(--success)',
}
const softVars: Record<string, string> = {
  accent: 'var(--accent-soft)',
  concept: 'var(--concept-soft)',
  connect: 'var(--connect-soft)',
  success: 'var(--success-soft)',
}

export default function DragSort({ config }: { config: DragSortWidget['config'] }) {
  const { buckets, items } = config
  const [placements, setPlacements] = useState<Record<string, string | null>>({})
  const [dragId, setDragId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<Record<string, 'correct' | 'wrong'>>({})

  const unplaced = items.filter(it => !placements[it.id])
  const sorted = Object.values(placements).filter(Boolean).length
  const total = items.length

  function onDrop(bucketId: string) {
    if (!dragId) return
    const item = items.find(i => i.id === dragId)
    if (!item) return
    const correct = item.correctBucket === bucketId
    setPlacements(prev => ({ ...prev, [dragId]: bucketId }))
    setFeedback(prev => ({ ...prev, [dragId]: correct ? 'correct' : 'wrong' }))
    if (!correct) {
      setTimeout(() => {
        setPlacements(prev => { const n = { ...prev }; delete n[dragId!]; return n })
        setFeedback(prev => { const n = { ...prev }; delete n[item.id]; return n })
      }, 700)
    }
    setDragId(null)
  }

  function onDragStart(id: string) {
    setDragId(id)
  }

  return (
    <Panel label="Sort items" readout={`${sorted}/${total} sorted`}>
      <div className="flex flex-col gap-4">
        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(buckets.length, 2)}, 1fr)` }}>
          {buckets.map(bucket => {
            const placed = items.filter(it => placements[it.id] === bucket.id)
            return (
              <div
                key={bucket.id}
                onDragOver={e => e.preventDefault()}
                onDrop={() => onDrop(bucket.id)}
                className="rounded-[var(--radius)] border-2 border-dashed p-3 min-h-[80px] flex flex-col gap-2 transition-all"
                style={{
                  borderColor: colorVars[bucket.color],
                  background: softVars[bucket.color],
                }}
              >
                <span className="tag" style={{ color: colorVars[bucket.color] }}>{bucket.label}</span>
                {placed.map(it => (
                  <div
                    key={it.id}
                    className="px-3 py-1.5 rounded-[var(--radius-sm)] text-[var(--text-sm)] font-medium"
                    style={{
                      background: colorVars[bucket.color],
                      color: '#fff',
                    }}
                  >
                    {it.label}
                  </div>
                ))}
              </div>
            )
          })}
        </div>
        <div className="flex flex-wrap gap-2">
          {unplaced.map(item => {
            const fb = feedback[item.id]
            return (
              <div
                key={item.id}
                draggable
                onDragStart={() => onDragStart(item.id)}
                className="px-3 py-2 rounded-[var(--radius-sm)] border cursor-grab active:cursor-grabbing select-none text-[var(--text-sm)] font-medium transition-all"
                style={{
                  background: fb === 'wrong' ? 'var(--danger-soft)' : 'var(--surface)',
                  borderColor: fb === 'wrong' ? 'var(--danger)' : 'var(--border)',
                  color: fb === 'wrong' ? 'var(--danger)' : 'var(--ink)',
                  transform: dragId === item.id ? 'scale(1.05)' : 'none',
                }}
              >
                {item.label}
              </div>
            )
          })}
          {unplaced.length === 0 && sorted === total && (
            <p className="tag text-[var(--success)]">All items sorted correctly!</p>
          )}
        </div>
      </div>
    </Panel>
  )
}
