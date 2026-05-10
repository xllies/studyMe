'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ChevronUp, ChevronRight } from 'lucide-react'
import type { WorkedExample as WorkedExampleType } from '@/lib/types'
import WidgetRouter from '@/components/widgets/WidgetRouter'

const difficultyColors = {
  easy: 'var(--success)',
  medium: 'var(--connect)',
  hard: 'var(--danger)',
}

const difficultyBg = {
  easy: 'var(--success-soft)',
  medium: 'var(--connect-soft)',
  hard: 'var(--danger-soft)',
}

export default function WorkedExample({
  example,
  index,
  onNext,
}: {
  example: WorkedExampleType
  index: number
  onNext?: () => void
}) {
  const [revealed, setRevealed] = useState(0)
  const [showMistakes, setShowMistakes] = useState(false)

  function showNext() { setRevealed(r => Math.min(r + 1, example.steps.length)) }
  function showAll() { setRevealed(example.steps.length) }
  function reset() { setRevealed(0) }

  const allRevealed = revealed >= example.steps.length

  return (
    <div
      className="rounded-[var(--radius)] border border-[var(--border)] overflow-hidden"
      id={`example-${example.questionNumber}`}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]"
        style={{ background: 'var(--surface)' }}
      >
        <div className="flex items-center gap-3">
          <span
            className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0"
            style={{ background: 'var(--concept)', color: '#fff' }}
          >
            {index + 1}
          </span>
          <div>
            <p className="font-semibold text-[var(--ink)] text-[var(--text-sm)]">
              Question {example.questionNumber}
            </p>
            <p className="tag text-[var(--muted)]">{example.topic}</p>
          </div>
        </div>
        <span
          className="tag px-2 py-1 rounded-[var(--radius-sm)]"
          style={{ background: difficultyBg[example.difficulty], color: difficultyColors[example.difficulty] }}
        >
          {example.difficulty}
        </span>
      </div>
      <div className="p-6 flex flex-col gap-5">
        {/* Question */}
        <div
          className="rounded-[var(--radius-sm)] border border-[var(--border)] p-4"
          style={{ background: 'var(--card)' }}
        >
          <p className="tag text-[var(--muted)] mb-2">Question</p>
          <p
            className="leading-relaxed"
            style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--mono-base)', color: 'var(--ink)' }}
          >
            {example.questionText}
          </p>
        </div>
        {/* Approach */}
        <div
          className="rounded-[var(--radius-sm)] border-l-4 px-4 py-3"
          style={{ borderLeftColor: 'var(--concept)', background: 'var(--concept-soft)' }}
        >
          <p className="tag text-[var(--concept)] mb-1">Strategy</p>
          <p className="text-[var(--text-sm)] text-[var(--body)]">{example.approach}</p>
        </div>
        {/* Steps */}
        <div className="flex flex-col gap-2">
          <p className="tag text-[var(--muted)]">Solution steps — {revealed}/{example.steps.length} revealed</p>
          <AnimatePresence>
            {example.steps.slice(0, revealed).map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="rounded-[var(--radius-sm)] border border-[var(--border)] overflow-hidden"
              >
                <div
                  className="flex items-start gap-3 px-4 py-3 border-b border-[var(--border)]"
                  style={{ background: 'var(--surface)' }}
                >
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5"
                    style={{ background: 'var(--concept)', color: '#fff' }}
                  >
                    {i + 1}
                  </span>
                  <code
                    className="flex-1 leading-relaxed"
                    style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--mono-base)', color: 'var(--ink)', whiteSpace: 'pre-wrap' }}
                  >
                    {step.content}
                  </code>
                </div>
                <div className="px-4 py-3" style={{ background: 'var(--card)' }}>
                  <p className="text-[var(--text-sm)] text-[var(--muted)]">{step.explanation}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        {/* Controls */}
        <div className="flex gap-2 flex-wrap">
          {!allRevealed && (
            <button
              onClick={showNext}
              className="flex items-center gap-1.5 px-4 py-2 rounded-[var(--radius-sm)] text-[var(--text-sm)] font-medium border transition-all"
              style={{ background: 'var(--concept-soft)', borderColor: 'var(--concept)' + '44', color: 'var(--concept)' }}
            >
              <ChevronDown size={14} />
              Show next step
            </button>
          )}
          {!allRevealed && (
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
              className="px-3 py-2 rounded-[var(--radius-sm)] text-[var(--text-sm)] border transition-all ml-auto"
              style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--muted)' }}
            >
              Reset
            </button>
          )}
        </div>
        {/* Final answer */}
        <AnimatePresence>
          {allRevealed && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-[var(--radius)] border-2 border-[var(--accent)] p-4"
              style={{ background: 'var(--accent-soft)' }}
            >
              <p className="tag text-[var(--accent)] mb-1">Final Answer</p>
              <p className="font-mono font-bold text-[var(--ink)]" style={{ fontSize: 'var(--text-lg)' }}>
                {example.finalAnswer}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
        {/* Widget */}
        {example.widget && allRevealed && (
          <WidgetRouter widget={example.widget} />
        )}
        {/* Common mistakes */}
        {example.commonMistakes && example.commonMistakes.length > 0 && (
          <div>
            <button
              onClick={() => setShowMistakes(m => !m)}
              className="flex items-center gap-2 text-[var(--text-sm)] text-[var(--muted)] hover:text-[var(--ink)] transition-colors"
            >
              {showMistakes ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              {showMistakes ? 'Hide' : 'Show'} common mistakes
            </button>
            <AnimatePresence>
              {showMistakes && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-3 rounded-[var(--radius-sm)] border border-[var(--danger)] overflow-hidden"
                  style={{ background: 'var(--danger-soft)' }}
                >
                  <ul className="px-4 py-3 flex flex-col gap-2">
                    {example.commonMistakes.map((m, i) => (
                      <li key={i} className="flex items-start gap-2 text-[var(--text-sm)]" style={{ color: 'var(--danger)' }}>
                        <span className="shrink-0 mt-1">✕</span>
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
        {/* Try another */}
        {onNext && (
          <button
            onClick={onNext}
            className="flex items-center justify-center gap-2 mt-2 py-2.5 rounded-[var(--radius)] border text-[var(--text-sm)] font-medium transition-all"
            style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
          >
            Try another example
            <ChevronRight size={14} />
          </button>
        )}
      </div>
    </div>
  )
}
