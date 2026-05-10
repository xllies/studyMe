'use client'

import { useState, useEffect, useRef } from 'react'
import { Play, Pause, ChevronLeft, ChevronRight } from 'lucide-react'
import Panel from '@/components/ui/Panel'
import type { ProcessFlowWidget } from '@/lib/types'

export default function ProcessFlow({ config }: { config: ProcessFlowWidget['config'] }) {
  const { steps, loop = false } = config
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (playing) {
      timerRef.current = setInterval(() => {
        setActive(prev => {
          const next = prev + 1
          if (next >= steps.length) {
            if (loop) return 0
            setPlaying(false)
            return prev
          }
          return next
        })
      }, 2000)
    } else {
      if (timerRef.current) clearInterval(timerRef.current)
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [playing, steps.length, loop])

  function prev() {
    setActive(i => (i - 1 + steps.length) % steps.length)
    setPlaying(false)
  }
  function next() {
    setActive(i => (i + 1) % steps.length)
    setPlaying(false)
  }

  const step = steps[active]

  return (
    <Panel label="Process" readout={`Step ${active + 1}/${steps.length}`}>
      <div className="flex flex-col gap-4">
        <div className="flex gap-1.5 flex-wrap">
          {steps.map((s, i) => (
            <button
              key={i}
              onClick={() => { setActive(i); setPlaying(false) }}
              className="transition-all duration-200 rounded-full border"
              style={{
                width: 28,
                height: 28,
                background: i < active ? 'var(--success-soft)' : i === active ? 'var(--accent)' : 'var(--surface)',
                borderColor: i === active ? 'var(--accent)' : i < active ? 'var(--success)' : 'var(--border)',
                color: i === active ? '#fff' : i < active ? 'var(--success)' : 'var(--muted)',
                fontSize: 'var(--text-xs)',
                fontWeight: 600,
              }}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <div
          className="rounded-[var(--radius)] border border-[var(--border)] p-5"
          style={{ background: 'var(--surface)', minHeight: 100 }}
        >
          <h3
            className="font-semibold mb-2"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)', fontSize: 'var(--text-lg)' }}
          >
            {step.title}
          </h3>
          <p className="text-[var(--text-base)] text-[var(--body)]">{step.description}</p>
        </div>
        <div className="flex items-center justify-center gap-3">
          <button onClick={prev} className="p-1.5 hover:bg-[var(--card)] rounded-full transition-colors">
            <ChevronLeft size={18} style={{ color: 'var(--muted)' }} />
          </button>
          <button
            onClick={() => setPlaying(p => !p)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-[var(--radius-sm)] border text-[var(--text-sm)] font-medium transition-all"
            style={{
              background: playing ? 'var(--accent-soft)' : 'var(--surface)',
              borderColor: playing ? 'var(--accent)' : 'var(--border)',
              color: playing ? 'var(--accent)' : 'var(--body)',
            }}
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
            {playing ? 'Pause' : 'Auto-play'}
          </button>
          <button onClick={next} className="p-1.5 hover:bg-[var(--card)] rounded-full transition-colors">
            <ChevronRight size={18} style={{ color: 'var(--muted)' }} />
          </button>
        </div>
      </div>
    </Panel>
  )
}
