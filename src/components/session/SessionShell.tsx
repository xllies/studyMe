'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Zap, BookOpen } from 'lucide-react'
import type { KlearSession } from '@/lib/types'
import IntroChapter from './IntroChapter'
import ChapterRenderer from './ChapterRenderer'
import ExamPrepChapter from './ExamPrepChapter'

interface SessionShellProps {
  session: KlearSession
  theme: string
}

export default function SessionShell({ session, theme }: SessionShellProps) {
  const [currentIdx, setCurrentIdx] = useState(0)
  const [direction, setDirection] = useState(1)
  const prevIdx = useRef(0)
  const totalTheory = session.chapters.length
  const hasExamPrep = !!session.examPrep && (session.examPrep.examples?.length ?? 0) > 0
  const maxIdx = totalTheory + (hasExamPrep ? 1 : 0)
  const isFuturistic = theme === 'futuristic'
  const isPlayful = theme === 'playful'

  function goTo(idx: number) {
    const clamped = Math.max(0, Math.min(idx, maxIdx))
    setDirection(clamped >= currentIdx ? 1 : -1)
    prevIdx.current = currentIdx
    setCurrentIdx(clamped)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleKey = useCallback((e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') goTo(currentIdx + 1)
    if (e.key === 'ArrowLeft') goTo(currentIdx - 1)
  }, [currentIdx]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [handleKey])

  useEffect(() => {
    if (theme) document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const isExamPrep = currentIdx === totalTheory + 1

  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 60 : -60,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: {
        duration: isFuturistic ? 0.18 : isPlayful ? 0.4 : 0.35,
        ease: isPlayful ? [0.34, 1.56, 0.64, 1] : [0.22, 1, 0.36, 1],
      },
    },
    exit: (dir: number) => ({
      x: dir > 0 ? -60 : 60,
      opacity: 0,
      transition: { duration: isFuturistic ? 0.12 : 0.22 },
    }),
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg)' }}>
      {/* Topbar */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="theme-topbar sticky top-0 z-40 border-b border-[var(--border)]"
        style={{
          height: 'var(--topbar-h)',
          background: isFuturistic ? 'rgba(3,11,23,0.92)' : `${theme === 'focus' ? 'var(--bg)' : 'var(--surface)'}ee`,
          backdropFilter: 'blur(12px)',
          position: 'sticky',
        }}
      >
        <div className="h-full max-w-[var(--max-w)] mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              className="w-7 h-7 rounded-[var(--radius-sm)] flex items-center justify-center"
              style={{ background: 'var(--accent)' }}
            >
              <BookOpen size={13} color="#fff" />
            </div>
            <span
              className="font-bold hidden sm:block"
              style={{
                fontFamily: 'var(--font-display)',
                color: 'var(--ink)',
                fontSize: 16,
                letterSpacing: isFuturistic ? '0.1em' : 'normal',
              }}
            >
              {isFuturistic ? 'KLEAR' : 'Klear'}
            </span>
          </div>

          {/* Progress dots */}
          <div className="flex items-center gap-1.5 flex-wrap justify-center">
            {Array.from({ length: maxIdx + 1 }, (_, i) => {
              const isExamP = hasExamPrep && i === maxIdx
              const active = i === currentIdx
              const done = i < currentIdx
              return (
                <motion.button
                  key={i}
                  onClick={() => goTo(i)}
                  whileHover={{ scale: 1.4 }}
                  whileTap={{ scale: 0.8 }}
                  className="rounded-full transition-colors"
                  style={{
                    width: isExamP ? 10 : active ? 24 : 8,
                    height: isExamP ? 10 : 8,
                    background: active
                      ? isExamP ? 'var(--accent)' : 'var(--concept)'
                      : done ? 'var(--border-hi)' : 'var(--border)',
                    borderRadius: active && !isExamP ? '4px' : '50%',
                    transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
                    outline: active ? `2px solid ${isExamP ? 'var(--accent)' : 'var(--concept)'}44` : 'none',
                    outlineOffset: 2,
                  }}
                  aria-label={i === 0 ? 'Intro' : isExamP ? 'Exam prep' : `Chapter ${i}`}
                />
              )
            })}
          </div>

          {/* Source + chapter indicator */}
          <div className="flex items-center gap-3 shrink-0">
            <span className="tag hidden md:block" style={{ color: 'var(--muted)', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {session.source}
            </span>
            <AnimatePresence mode="wait">
              <motion.span
                key={currentIdx}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="tag px-2 py-1 rounded-[var(--radius-sm)]"
                style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                {currentIdx === 0 ? 'intro' : isExamPrep ? '⚡ exam' : `${currentIdx}/${totalTheory}`}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>
        {/* Futuristic bottom glow line */}
        {isFuturistic && (
          <div
            className="absolute bottom-0 left-0 right-0 h-px"
            style={{ background: 'linear-gradient(90deg, transparent, var(--accent) 30%, var(--connect) 70%, transparent)', opacity: 0.5 }}
          />
        )}
      </motion.header>

      {/* Main content with slide transitions */}
      <main className="flex-1 relative z-10">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentIdx}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
          >
            {currentIdx === 0 && (
              <IntroChapter session={session} onBegin={() => goTo(1)} onGoToChapter={goTo} />
            )}
            {currentIdx > 0 && !isExamPrep && session.chapters[currentIdx - 1] && (
              <ChapterRenderer
                chapter={session.chapters[currentIdx - 1]}
                totalChapters={totalTheory}
                hasExamPrep={hasExamPrep}
              />
            )}
            {isExamPrep && session.examPrep && (
              <ExamPrepChapter examPrep={session.examPrep} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating bottom nav */}
      <motion.nav
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="sticky bottom-4 z-40 flex justify-center px-4 pointer-events-none"
      >
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-full border border-[var(--border)] pointer-events-auto"
          style={{
            background: isFuturistic ? 'rgba(7,16,32,0.95)' : `var(--surface)ee`,
            backdropFilter: 'blur(16px)',
            boxShadow: isFuturistic ? 'var(--glow), 0 4px 24px rgba(0,0,0,0.4)' : '0 4px 24px rgba(0,0,0,0.12)',
            borderColor: isFuturistic ? 'var(--border-hi)' : undefined,
          }}
        >
          <motion.button
            whileHover={{ x: -2 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => goTo(currentIdx - 1)}
            disabled={currentIdx === 0}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-[var(--text-sm)] transition-all disabled:opacity-25"
            style={{ color: 'var(--muted)' }}
          >
            <ChevronLeft size={14} />
            {isFuturistic ? 'PREV' : 'Prev'}
          </motion.button>

          <div
            className="w-px h-4"
            style={{ background: 'var(--border)' }}
          />

          <AnimatePresence mode="wait">
            <motion.span
              key={currentIdx}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.15 }}
              className="tag px-2 whitespace-nowrap"
              style={{ color: 'var(--muted)', minWidth: 60, textAlign: 'center' }}
            >
              {currentIdx === 0 ? 'intro' : isExamPrep ? '⚡ prep' : `${currentIdx} / ${totalTheory}`}
            </motion.span>
          </AnimatePresence>

          <div className="w-px h-4" style={{ background: 'var(--border)' }} />

          <motion.button
            whileHover={{ x: 2 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => goTo(currentIdx + 1)}
            disabled={currentIdx >= maxIdx}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-[var(--text-sm)] transition-all disabled:opacity-25"
            style={{
              color: hasExamPrep && currentIdx === totalTheory ? 'var(--accent)' : 'var(--muted)',
            }}
          >
            {hasExamPrep && currentIdx === totalTheory ? (
              <><Zap size={12} />{isFuturistic ? 'EXAM MODULE' : 'Exam'}</>
            ) : (
              <>{isFuturistic ? 'NEXT' : 'Next'}<ChevronRight size={14} /></>
            )}
          </motion.button>
        </div>
      </motion.nav>
    </div>
  )
}
