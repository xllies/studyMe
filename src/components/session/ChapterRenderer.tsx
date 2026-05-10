'use client'

import { motion } from 'framer-motion'
import type { Chapter } from '@/lib/types'
import SectionRenderer from './SectionRenderer'

interface ChapterRendererProps {
  chapter: Chapter
  totalChapters: number
  hasExamPrep: boolean
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
}

export default function ChapterRenderer({ chapter, totalChapters }: ChapterRendererProps) {
  return (
    <section
      id={`chapter-${chapter.number}`}
      className="w-full max-w-[var(--max-w)] mx-auto px-4 sm:px-6 py-16"
    >
      <motion.div variants={stagger} initial="hidden" animate="visible">
        <motion.p variants={fadeUp} className="tag mb-4" style={{ color: 'var(--muted)' }}>
          Chapter {String(chapter.number).padStart(2, '0')} of {String(totalChapters).padStart(2, '0')}
        </motion.p>

        <motion.h1
          variants={fadeUp}
          className="leading-tight mb-4"
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 300,
            fontSize: 'var(--text-2xl)',
            color: 'var(--ink)',
          }}
        >
          {chapter.title}{' '}
          <span style={{ color: 'var(--accent)' }}>{chapter.titleAccent}</span>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          className="max-w-[620px]"
          style={{ fontSize: 'var(--text-lg)', color: 'var(--muted)', lineHeight: 1.5 }}
        >
          {chapter.lede}
        </motion.p>
      </motion.div>

      {chapter.sections.map((section, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 + i * 0.15, ease: [0.22, 1, 0.36, 1] }}
        >
          <SectionRenderer section={section} />
        </motion.div>
      ))}
    </section>
  )
}
