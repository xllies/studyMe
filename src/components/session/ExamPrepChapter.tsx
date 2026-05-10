'use client'

import { useRef } from 'react'
import type { ExamPrepChapter as ExamPrepChapterType } from '@/lib/types'
import WorkedExample from './WorkedExample'

export default function ExamPrepChapter({ examPrep }: { examPrep: ExamPrepChapterType }) {
  const exampleRefs = useRef<(HTMLDivElement | null)[]>([])

  function scrollToNext(i: number) {
    const next = exampleRefs.current[i + 1]
    if (next) {
      next.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <section
      id="exam-prep"
      className="w-full max-w-[var(--max-w)] mx-auto px-4 sm:px-6 py-16"
    >
      <p className="tag mb-4" style={{ color: 'var(--accent)' }}>⚡ Exam prep</p>
      <h1
        className="leading-tight mb-4"
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 300,
          fontSize: 'var(--text-2xl)',
          color: 'var(--ink)',
        }}
      >
        {examPrep.title}{' '}
        <span style={{ color: 'var(--accent)' }}>{examPrep.titleAccent}</span>
      </h1>
      <p
        className="max-w-[620px] mb-12"
        style={{ fontSize: 'var(--text-lg)', color: 'var(--muted)', lineHeight: 1.5 }}
      >
        {examPrep.lede}
      </p>
      <div className="flex flex-col gap-8">
        {examPrep.examples.map((example, i) => (
          <div key={i} ref={el => { exampleRefs.current[i] = el }}>
            <WorkedExample
              example={example}
              index={i}
              onNext={i < examPrep.examples.length - 1 ? () => scrollToNext(i) : undefined}
            />
          </div>
        ))}
      </div>
    </section>
  )
}
