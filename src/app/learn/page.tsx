'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import SessionShell from '@/components/session/SessionShell'
import type { KlearSession } from '@/lib/types'

export default function LearnPage() {
  const router = useRouter()
  const [session, setSession] = useState<KlearSession | null>(null)
  const [theme, setTheme] = useState('clean')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('klear-session')
      if (!raw) {
        router.replace('/')
        return
      }
      const data = JSON.parse(raw)
      setSession(data.session)
      setTheme(data.theme ?? 'clean')
      setReady(true)
    } catch {
      router.replace('/')
    }
  }, [router])

  if (!ready || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
        <div className="flex items-center gap-3 text-[var(--muted)]">
          <Loader2 size={20} className="animate-spin" />
          <span className="tag">Loading session...</span>
        </div>
      </div>
    )
  }

  return <SessionShell session={session} theme={theme} />
}
