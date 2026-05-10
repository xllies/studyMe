'use client'

import { motion } from 'framer-motion'
import type { KlearSession } from '@/lib/types'
import { BookOpen, Zap, ArrowRight } from 'lucide-react'
import Button from '@/components/ui/Button'

interface IntroChapterProps {
  session: KlearSession
  onBegin: () => void
  onGoToChapter: (idx: number) => void
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
}

export default function IntroChapter({ session, onBegin, onGoToChapter }: IntroChapterProps) {
  const totalTheory = session.chapters.length
  const hasExamPrep = !!session.examPrep && (session.examPrep.examples?.length ?? 0) > 0

  return (
    <section className="w-full max-w-[var(--max-w)] mx-auto px-4 sm:px-6 py-16">
      <motion.div variants={stagger} initial="hidden" animate="visible">
        {/* Eyebrow */}
        <motion.p variants={fadeUp} className="tag mb-4" style={{ color: 'var(--accent)' }}>
          Generated study session
        </motion.p>

        {/* Title */}
        <motion.h1
          variants={fadeUp}
          className="leading-tight mb-3 max-w-[840px]"
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 200,
            fontSize: 'var(--text-2xl)',
            color: 'var(--ink)',
          }}
        >
          {session.title}{' '}
          <span style={{ color: 'var(--accent)' }}>{session.subtitle}</span>
        </motion.h1>

        {/* Lede */}
        <motion.p
          variants={fadeUp}
          className="mb-10 max-w-[560px]"
          style={{ fontSize: 'var(--text-lg)', color: 'var(--muted)', lineHeight: 1.6 }}
        >
          {totalTheory} chapters · {session.interestTags.length} interests woven in
          {hasExamPrep ? ` · ${session.examPrep!.examples.length} exam examples` : ''}
        </motion.p>

        {/* Cards */}
        <div className="grid gap-5" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
          {/* Left: session info + CTA */}
          <motion.div
            variants={fadeUp}
            className="theme-card rounded-[var(--radius)] border border-[var(--border)] p-6 flex flex-col gap-5"
            style={{ background: 'var(--surface)' }}
          >
            <div>
              <p className="tag mb-1.5" style={{ color: 'var(--muted)' }}>Source</p>
              <p className="font-medium" style={{ color: 'var(--ink)' }}>{session.source}</p>
            </div>
            <div>
              <p className="tag mb-2" style={{ color: 'var(--muted)' }}>Your interests</p>
              <div className="flex flex-wrap gap-1.5">
                {session.interestTags.map((tag, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 + i * 0.05 }}
                    className="px-2.5 py-1 rounded-full text-[var(--text-sm)] font-medium"
                    style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    {tag}
                  </motion.span>
                ))}
              </div>
            </div>
            <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
              <Button onClick={onBegin} size="lg" className="theme-btn-primary">
                <BookOpen size={16} />
                Begin Chapter 1
                <ArrowRight size={14} />
              </Button>
            </motion.div>
          </motion.div>

          {/* Right: Table of contents */}
          <motion.div
            variants={fadeUp}
            className="theme-card rounded-[var(--radius)] border border-[var(--border)] p-6 flex flex-col gap-1"
            style={{ background: 'var(--surface)' }}
          >
            <p className="tag mb-3" style={{ color: 'var(--muted)' }}>Table of contents</p>
            {session.chapters.map((ch, i) => (
              <motion.button
                key={i}
                onClick={() => onGoToChapter(i + 1)}
                whileHover={{ x: 4 }}
                className="flex items-center gap-3 py-2.5 px-3 rounded-[var(--radius-sm)] text-left transition-colors group"
                style={{ color: 'var(--body)' }}
              >
                <span className="tag shrink-0 w-6 text-center" style={{ color: 'var(--muted)' }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="flex-1 text-[var(--text-sm)] group-hover:text-[var(--ink)] transition-colors">
                  {ch.title}{' '}
                  <span style={{ color: 'var(--accent)' }}>{ch.titleAccent}</span>
                </span>
                <ArrowRight size={12} style={{ color: 'var(--border-hi)', opacity: 0 }} className="group-hover:opacity-100 transition-opacity" />
              </motion.button>
            ))}
            {hasExamPrep && (
              <motion.button
                onClick={() => onGoToChapter(totalTheory + 1)}
                whileHover={{ x: 4 }}
                className="flex items-center gap-3 py-2.5 px-3 rounded-[var(--radius-sm)] text-left mt-1 border border-[var(--border)] transition-all group"
                style={{
                  background: 'var(--accent-soft)',
                  borderColor: 'var(--accent)33',
                }}
              >
                <Zap size={14} style={{ color: 'var(--accent)' }} className="shrink-0" />
                <span className="flex-1 text-[var(--text-sm)] font-medium" style={{ color: 'var(--accent)' }}>
                  Exam prep — {session.examPrep!.examples.length} worked examples
                </span>
              </motion.button>
            )}
          </motion.div>
        </div>
      </motion.div>
    </section>
  )
}
