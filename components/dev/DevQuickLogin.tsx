'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface Dev { id: string; name: string; email: string }

export default function DevQuickLogin() {
  const router = useRouter()
  const [devs, setDevs]   = useState<Dev[]>([])
  const [busy, setBusy]   = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/dev/auth/dev-login')
      .then(r => r.json())
      .then(d => setDevs(d.developers ?? []))
      .catch(() => {})
  }, [])

  async function login(devId: string) {
    setBusy(devId)
    const res = await fetch('/api/dev/auth/dev-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ developer_id: devId }),
    })
    if (res.ok) {
      router.push('/dev/dashboard')
    } else {
      setBusy(null)
    }
  }

  if (devs.length === 0) return null

  return (
    <div className="mt-4 rounded-2xl border border-dashed border-amber-500/30 bg-amber-500/5 p-5">
      <p className="text-amber-400/70 text-[11px] font-bold uppercase tracking-widest mb-3">
        🛠 Dev mode — login rápido
      </p>
      <div className="space-y-2">
        {devs.map(dev => (
          <button
            key={dev.id}
            onClick={() => login(dev.id)}
            disabled={busy === dev.id}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl border border-white/8 bg-white/[0.02] hover:border-amber-500/30 hover:bg-amber-500/5 transition-all disabled:opacity-50"
          >
            <div className="text-left">
              <p className="text-white/70 text-xs font-medium">{dev.name}</p>
              <p className="text-white/25 text-[10px]">{dev.email}</p>
            </div>
            <span className="text-amber-400/60 text-xs">
              {busy === dev.id ? '...' : 'Entrar →'}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
