'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCw } from 'lucide-react'
import Panel from '@/components/ui/Panel'
import type { FlashcardWidget } from '@/lib/types'

export default function Flashcard({ config }: { config: FlashcardWidget['config'] }) {
  const { cards } = config
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const card = cards[index]

  function prev() {
    setIndex(i => (i - 1 + cards.length) % cards.length)
    setFlipped(false)
  }
  function next() {
    setIndex(i => (i + 1) % cards.length)
    setFlipped(false)
  }

  return (
    <Panel label="Flashcards" readout={`${index + 1} / ${cards.length}`}>
      <div className="flex flex-col items-center gap-4">
        <div
          className="w-full cursor-pointer select-none"
          style={{ perspective: '800px' }}
          onClick={() => setFlipped(f => !f)}
        >
          <div
            className="relative w-full transition-transform duration-500"
            style={{
              transformStyle: 'preserve-3d',
              transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
              minHeight: 140,
            }}
          >
            {/* Front */}
            <div
              className="absolute inset-0 flex items-center justify-center p-5 rounded-[var(--radius)] border"
              style={{
                background: 'var(--concept-soft)',
                borderColor: 'var(--concept)' + '44',
                backfaceVisibility: 'hidden',
              }}
            >
              <p className="text-center text-[var(--text-base)] font-medium text-[var(--ink)]">
                {card.front}
              </p>
            </div>
            {/* Back */}
            <div
              className="absolute inset-0 flex items-center justify-center p-5 rounded-[var(--radius)] border"
              style={{
                background: 'var(--accent-soft)',
                borderColor: 'var(--accent)' + '44',
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
            >
              <p className="text-center text-[var(--text-base)] text-[var(--ink)]">
                {card.back}
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={prev} className="p-1.5 rounded-full hover:bg-[var(--card)] transition-colors" aria-label="Previous">
            <ChevronLeft size={18} style={{ color: 'var(--muted)' }} />
          </button>
          <p className="tag text-[var(--muted)]">Click card to flip</p>
          <button onClick={() => setFlipped(f => !f)} className="p-1.5 rounded-full hover:bg-[var(--card)] transition-colors" aria-label="Flip">
            <RotateCw size={14} style={{ color: 'var(--muted)' }} />
          </button>
          <button onClick={next} className="p-1.5 rounded-full hover:bg-[var(--card)] transition-colors" aria-label="Next">
            <ChevronRight size={18} style={{ color: 'var(--muted)' }} />
          </button>
        </div>
      </div>
    </Panel>
  )
}
