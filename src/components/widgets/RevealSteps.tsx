'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, RotateCcw } from 'lucide-react'
import Panel from '@/components/ui/Panel'
import type { RevealStepsWidget } from '@/lib/types'

export default function RevealSteps({ config }: { config: RevealStepsWidget['config'] }) {
  const { title, steps } = config
  const [revealed, setRevealed] = useState(0)

  function showNext() {
    setRevealed(r => Math.min(r + 1, steps.length))
  }
  function reset() {
    setRevealed(0)
  }
  function showAll() {
    setRevealed(steps.length)
  }

  return (
    <Panel label="Solution steps" readout={`${revealed}/${steps.length} shown`}>
      <div className="flex flex-col gap-4">
        <h4 className="text-[var(--text-sm)] font-semibold text-[var(--ink)]">{title}</h4>
        <div className="flex flex-col gap-2">
          <AnimatePresence>
            {steps.slice(0, revealed).map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="rounded-[var(--radius-sm)] border border-[var(--border)] overflow-hidden"
              >
                <div
                  className="px-4 py-2 border-b border-[var(--border)] flex items-center gap-2"
                  style={{ background: 'var(--surface)' }}
                >
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                    style={{ background: 'var(--concept)', color: '#fff', fontSize: 10 }}
                  >
                    {i + 1}
                  </span>
                  <code
                    className="text-[var(--mono-base)] text-[var(--ink)] flex-1"
                    style={{ fontFamily: 'var(--font-mono)', whiteSpace: 'pre-wrap' }}
                  >
                    {step.content}
                  </code>
                </div>
                {step.explanation && (
                  <div className="px-4 py-2" style={{ background: 'var(--card)' }}>
                    <p className="text-[var(--text-sm)] text-[var(--muted)]">{step.explanation}</p>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <div className="flex gap-2 flex-wrap">
          {revealed < steps.length && (
            <button
              onClick={showNext}
              className="flex items-center gap-1.5 px-4 py-2 rounded-[var(--radius-sm)] text-[var(--text-sm)] font-medium border transition-all"
              style={{ background: 'var(--concept-soft)', borderColor: 'var(--concept)' + '44', color: 'var(--concept)' }}
            >
              <ChevronDown size={14} />
              Show next step
            </button>
          )}
          {revealed < steps.length && (
            <button
              onClick={showAll}
              className="px-4 py-2 rounded-[var(--radius-sm)] text-[var(--text-sm)] border transition-all"
              style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--muted)' }}
            >
              Show answer
            </button>
          )}
          {revealed > 0 && (
            <button
              onClick={reset}
              className="flex items-center gap-1 px-3 py-2 rounded-[var(--radius-sm)] text-[var(--text-sm)] border transition-all ml-auto"
              style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--muted)' }}
            >
              <RotateCcw size={12} />
              Reset
            </button>
          )}
        </div>
      </div>
    </Panel>
  )
}
