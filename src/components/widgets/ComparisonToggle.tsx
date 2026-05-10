'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Panel from '@/components/ui/Panel'
import type { ComparisonToggleWidget } from '@/lib/types'

export default function ComparisonToggle({ config }: { config: ComparisonToggleWidget['config'] }) {
  const { stateA, stateB, highlightDifferences = true } = config
  const [active, setActive] = useState<'A' | 'B'>('A')
  const current = active === 'A' ? stateA : stateB
  const other = active === 'A' ? stateB : stateA

  function isDifferent(key: string): boolean {
    return highlightDifferences && stateA.data[key] !== stateB.data[key]
  }

  return (
    <Panel label="Comparison">
      <div className="flex flex-col gap-4">
        <div
          className="flex rounded-[var(--radius)] border border-[var(--border)] overflow-hidden"
          style={{ background: 'var(--surface)' }}
        >
          {(['A', 'B'] as const).map(side => (
            <button
              key={side}
              onClick={() => setActive(side)}
              className="flex-1 py-2.5 text-[var(--text-sm)] font-medium transition-all duration-200"
              style={{
                background: active === side ? 'var(--accent)' : 'transparent',
                color: active === side ? '#fff' : 'var(--muted)',
              }}
            >
              {side === 'A' ? stateA.label : stateB.label}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="flex flex-col gap-2"
          >
            <p className="text-[var(--text-sm)] text-[var(--muted)] italic">{current.description}</p>
            <div className="flex flex-col gap-1.5">
              {Object.entries(current.data).map(([key, val]) => (
                <div
                  key={key}
                  className="flex items-center justify-between py-2 px-3 rounded-[var(--radius-sm)] border"
                  style={{
                    background: isDifferent(key) ? 'var(--accent-soft)' : 'var(--card)',
                    borderColor: isDifferent(key) ? 'var(--accent)' + '44' : 'var(--border)',
                  }}
                >
                  <span className="tag text-[var(--muted)]">{key}</span>
                  <span
                    className="text-[var(--text-sm)] font-medium"
                    style={{ color: isDifferent(key) ? 'var(--accent)' : 'var(--ink)' }}
                  >
                    {val}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </Panel>
  )
}
