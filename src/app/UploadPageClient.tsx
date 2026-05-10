'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader2, BookOpen, FileText, Zap, Sparkles } from 'lucide-react'
import FileUploader from '@/components/upload/FileUploader'
import FileCard from '@/components/upload/FileCard'
import InterestPicker from '@/components/upload/InterestPicker'
import ThemePicker from '@/components/upload/ThemePicker'
import Button from '@/components/ui/Button'
import type { UploadedFile, DocumentType, ThemeName } from '@/lib/types'

const LOADING_MESSAGES = [
  'Reading your documents...',
  'Identifying key topics...',
  'Building interactive chapters...',
  'Preparing worked examples...',
  'Adding real-world connections...',
  'Almost ready...',
]

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
}

export default function UploadPageClient() {
  const router = useRouter()
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [interests, setInterests] = useState<string[]>([])
  const [theme, setTheme] = useState<ThemeName>('clean')
  const [loading, setLoading] = useState(false)
  const [loadingMsg, setLoadingMsg] = useState(0)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // Simulated progress: 0→90% over ~35s, then waits for actual response
  useEffect(() => {
    if (!loading) {
      setProgress(0)
      return
    }
    const start = Date.now()
    const targetMs = 35000 // expected ~35s for generation
    const t = setInterval(() => {
      const elapsed = Date.now() - start
      const ratio = Math.min(elapsed / targetMs, 1)
      // ease out so it slows as it approaches 90%
      const eased = 1 - Math.pow(1 - ratio, 2.5)
      setProgress(Math.min(eased * 90, 90))
      const msgIdx = Math.min(Math.floor((elapsed / targetMs) * LOADING_MESSAGES.length), LOADING_MESSAGES.length - 1)
      setLoadingMsg(msgIdx)
    }, 200)
    return () => clearInterval(t)
  }, [loading])

  function addFiles(newFiles: UploadedFile[]) {
    setFiles(prev => [...prev, ...newFiles].slice(0, 10))
  }
  function updateType(id: string, type: DocumentType) {
    setFiles(prev => prev.map(f => f.id === id ? { ...f, type } : f))
  }
  function removeFile(id: string) {
    setFiles(prev => prev.filter(f => f.id !== id))
  }

  const hasTestFiles = files.some(f => f.type === 'test')
  const canGenerate = files.length > 0 && interests.length > 0 && !loading

  async function generate() {
    if (!canGenerate) return
    setLoading(true)
    setError(null)
    setLoadingMsg(0)
    try {
      const formData = new FormData()
      formData.append('meta', JSON.stringify(files.map(f => ({ filename: f.name, type: f.type }))))
      formData.append('interests', JSON.stringify(interests))
      formData.append('theme', theme)
      files.forEach(f => formData.append('files', f.file))

      const res = await fetch('/api/generate', { method: 'POST', body: formData })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Generation failed')

      setProgress(100)
      await new Promise(r => setTimeout(r, 400))
      sessionStorage.setItem('klear-session', JSON.stringify({ session: data.session, theme }))
      router.push('/learn')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  const isFuturistic = theme === 'futuristic'
  const isPlayful = theme === 'playful'

  return (
    <div className="min-h-screen flex flex-col relative" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="theme-topbar relative border-b border-[var(--border)] py-4"
        style={{ background: 'var(--surface)', position: 'sticky', top: 0, zIndex: 50 }}
      >
        <div className="max-w-[720px] mx-auto px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ rotate: isPlayful ? 15 : 0, scale: 1.1 }}
              className="w-9 h-9 rounded-[var(--radius-sm)] flex items-center justify-center"
              style={{ background: 'var(--accent)' }}
            >
              <BookOpen size={17} color="#fff" />
            </motion.div>
            <div>
              <span
                className={`font-bold ${isFuturistic ? 'blink' : ''}`}
                style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)', fontSize: 20, letterSpacing: isFuturistic ? '0.1em' : 'normal' }}
              >
                {isFuturistic ? 'KLEAR' : 'Klear'}
              </span>
              {isFuturistic && (
                <span className="ml-2 tag" style={{ color: 'var(--accent)', fontSize: 9 }}>SYS:READY</span>
              )}
            </div>
          </div>
          <span className="tag hidden sm:block" style={{ color: 'var(--muted)' }}>
            {isFuturistic ? 'DOCUMENT_PROCESSOR v2.4' : isPlayful ? '✨ Let\'s learn something!' : 'Transform lectures into interactive sessions'}
          </span>
        </div>
      </motion.header>

      {/* Hero */}
      <div className="relative z-10 max-w-[720px] mx-auto px-4 sm:px-6 pt-14 pb-6 w-full">
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="visible"
          className="flex flex-col gap-2"
        >
          <motion.p variants={fadeUp} className="tag" style={{ color: 'var(--accent)' }}>
            {isFuturistic ? '// INITIALIZING LEARNING MODULE' : isPlayful ? '🎉 Ready to study?' : 'Step 1 of 3'}
          </motion.p>
          <motion.h1
            variants={fadeUp}
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: isFuturistic ? 600 : 300,
              fontSize: 'clamp(28px, 4vw, 48px)',
              color: 'var(--ink)',
              lineHeight: 1.15,
              letterSpacing: isFuturistic ? '0.05em' : 'normal',
            }}
          >
            {isFuturistic ? (
              <>Upload. Process. <span style={{ color: 'var(--accent)' }}>Learn.</span></>
            ) : isPlayful ? (
              <>Drop your notes, get a <span style={{ color: 'var(--accent)' }}>super</span> study session 🚀</>
            ) : theme === 'focus' ? (
              <>Turn your documents into <span style={{ color: 'var(--accent)' }}>understanding</span></>
            ) : (
              <>Turn lectures into something <span style={{ color: 'var(--accent)' }}>you actually want to read</span></>
            )}
          </motion.h1>
          <motion.p variants={fadeUp} style={{ fontSize: 'var(--text-lg)', color: 'var(--muted)', maxWidth: 480 }}>
            {isFuturistic
              ? 'Upload PDF/TXT documents. AI generates structured interactive modules with real-world associations.'
              : 'Upload any lecture PDF or notes, pick what you love, and get a chaptered interactive session in seconds.'}
          </motion.p>
        </motion.div>
      </div>

      {/* Main content */}
      <main className="relative z-10 flex-1 max-w-[720px] mx-auto px-4 sm:px-6 pb-20 w-full">
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="visible"
          className="flex flex-col gap-10"
        >
          {/* Step 1: Upload */}
          <motion.section variants={fadeUp} className="flex flex-col gap-4">
            <StepLabel number="01" label={isFuturistic ? 'LOAD DOCUMENTS' : isPlayful ? '📁 Add your files' : 'Upload documents'} theme={theme} />
            <FileUploader onFilesAdded={addFiles} disabled={loading} />
            <AnimatePresence>
              {files.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex flex-col gap-2"
                >
                  {files.map((f, i) => (
                    <motion.div
                      key={f.id}
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 16 }}
                      transition={{ delay: i * 0.04 }}
                    >
                      <FileCard file={f} onTypeChange={updateType} onRemove={removeFile} />
                    </motion.div>
                  ))}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex gap-4 pt-1"
                  >
                    {[
                      { type: 'lecture', color: 'var(--concept)', count: files.filter(f => f.type === 'lecture').length },
                      { type: 'test', color: 'var(--accent)', count: files.filter(f => f.type === 'test').length },
                      { type: 'example', color: 'var(--connect)', count: files.filter(f => f.type === 'example').length },
                    ].map(({ type, color, count }) => count > 0 && (
                      <span key={type} className="flex items-center gap-1.5 tag" style={{ color: 'var(--muted)' }}>
                        <span className="w-2 h-2 rounded-full" style={{ background: color }} />
                        {count} {type}
                      </span>
                    ))}
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>

          {/* Step 2: Interests */}
          <motion.section variants={fadeUp} className="flex flex-col gap-4">
            <StepLabel number="02" label={isFuturistic ? 'CONFIGURE ASSOCIATIONS' : isPlayful ? '❤️ What do you love?' : 'Connect to your world'} theme={theme} />
            <p className="text-[var(--text-sm)]" style={{ color: 'var(--muted)' }}>
              {isFuturistic
                ? 'Select interest vectors — the system will map academic concepts to these domains.'
                : isPlayful
                ? 'Pick what makes you happy! We\'ll make your boring notes way more fun 🎮'
                : 'The AI weaves your interests into every explanation, making concepts click faster.'}
            </p>
            <InterestPicker interests={interests} onChange={setInterests} />
          </motion.section>

          {/* Step 3: Theme */}
          <motion.section variants={fadeUp} className="flex flex-col gap-4">
            <StepLabel number="03" label={isFuturistic ? 'SELECT INTERFACE MODE' : isPlayful ? '🎨 Pick your vibe' : 'Choose your style'} theme={theme} />
            <p className="text-[var(--text-sm)]" style={{ color: 'var(--muted)' }}>
              {isFuturistic ? 'Each mode alters the visual interface layer and interaction paradigm.'
                : isPlayful ? 'Each theme feels totally different — try them all!'
                : 'Four completely different visual experiences. Switch anytime.'}
            </p>
            <ThemePicker selected={theme} onChange={setTheme} />
          </motion.section>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="rounded-[var(--radius)] border border-[var(--danger)] p-4"
                style={{ background: 'var(--danger-soft)' }}
              >
                <p className="text-[var(--text-sm)]" style={{ color: 'var(--danger)' }}>{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Loading panel */}
          <AnimatePresence>
            {loading && (
              <motion.div
                initial={{ opacity: 0, y: 12, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="theme-card rounded-[var(--radius)] border border-[var(--border)] p-5 overflow-hidden"
                style={{ background: 'var(--surface)' }}
              >
                <div className="flex items-center gap-3 mb-3">
                  <Loader2 size={16} className="animate-spin" style={{ color: 'var(--accent)' }} />
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={loadingMsg}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="font-medium text-[var(--text-sm)]"
                      style={{ color: 'var(--ink)' }}
                    >
                      {LOADING_MESSAGES[loadingMsg]}
                    </motion.span>
                  </AnimatePresence>
                  <span className="ml-auto font-mono text-[var(--mono-base)]" style={{ color: 'var(--accent)' }}>
                    {Math.round(progress)}%
                  </span>
                </div>
                {/* Progress bar */}
                <div
                  className="relative h-2 rounded-full overflow-hidden"
                  style={{ background: 'var(--border)' }}
                >
                  <motion.div
                    className="absolute inset-y-0 left-0 rounded-full"
                    style={{
                      background: isFuturistic
                        ? 'linear-gradient(90deg, var(--accent), var(--connect))'
                        : isPlayful
                        ? 'linear-gradient(90deg, var(--accent), #FF8C5A)'
                        : 'var(--accent)',
                      boxShadow: isFuturistic ? '0 0 12px var(--accent)' : 'none',
                    }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                  />
                  {/* Shimmer overlay */}
                  <motion.div
                    className="absolute inset-0 rounded-full"
                    style={{
                      background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
                      backgroundSize: '200% 100%',
                    }}
                    animate={{ backgroundPosition: ['200% 0%', '-200% 0%'] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
                  />
                </div>
                <p className="tag mt-3" style={{ color: 'var(--muted)' }}>
                  {isFuturistic ? 'Generation typically completes within 30-45 seconds. Do not refresh.'
                    : 'This usually takes 30-45 seconds — go grab a coffee ☕'}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Generate button */}
          <motion.div variants={fadeUp} className="flex flex-col gap-3 pb-4">
            {!canGenerate && !loading && (
              <p className="tag text-center" style={{ color: 'var(--muted)' }}>
                {files.length === 0
                  ? isFuturistic ? '[ AWAITING INPUT FILES ]' : 'Upload at least one file to continue'
                  : isFuturistic ? '[ SELECT INTEREST VECTORS ]' : 'Select at least one interest to continue'}
              </p>
            )}
            <motion.div
              whileHover={canGenerate ? { scale: isPlayful ? 1.02 : 1.01 } : {}}
              whileTap={canGenerate ? { scale: 0.98 } : {}}
            >
              <Button
                size="lg"
                onClick={generate}
                disabled={!canGenerate || loading}
                className="theme-btn-primary w-full"
              >
                {loading ? (
                  <><Loader2 size={16} className="animate-spin" />Generating your session...</>
                ) : hasTestFiles ? (
                  <><Zap size={16} />{isFuturistic ? 'EXECUTE: SESSION + EXAM MODULE' : isPlayful ? '⚡ Generate + Exam prep!' : 'Generate session + exam prep →'}</>
                ) : (
                  <><Sparkles size={16} />{isFuturistic ? 'EXECUTE: GENERATE SESSION' : isPlayful ? '🚀 Generate my study session!' : 'Generate learning session →'}</>
                )}
              </Button>
            </motion.div>
            {canGenerate && !loading && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="tag text-center"
                style={{ color: 'var(--muted)' }}
              >
                {isFuturistic ? `Ready: ${files.length} file(s) · ${interests.length} interest vector(s)`
                  : `${files.length} file${files.length > 1 ? 's' : ''} · ${interests.length} interest${interests.length > 1 ? 's' : ''} · takes ~30s`}
              </motion.p>
            )}
          </motion.div>
        </motion.div>
      </main>
    </div>
  )
}

function StepLabel({ number, label, theme }: { number: string; label: string; theme: string }) {
  const isFuturistic = theme === 'futuristic'
  return (
    <div className="flex items-center gap-3">
      <div
        className="flex items-center justify-center w-7 h-7 rounded-full shrink-0 font-mono font-bold"
        style={{
          background: isFuturistic ? 'transparent' : 'var(--accent)',
          border: isFuturistic ? '1px solid var(--accent)' : 'none',
          color: isFuturistic ? 'var(--accent)' : '#fff',
          fontSize: 11,
        }}
      >
        {number}
      </div>
      <h2
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: isFuturistic ? 400 : 600,
          fontSize: 'var(--text-xl)',
          color: 'var(--ink)',
          letterSpacing: isFuturistic ? '0.06em' : 'normal',
        }}
      >
        {label}
      </h2>
    </div>
  )
}
