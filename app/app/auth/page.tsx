'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function AppAuthPage() {
  const router = useRouter()
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/app/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      router.push('/app/dashboard')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  const input = 'w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-white/25 focus:outline-none focus:border-[#6c63ff]/60 focus:bg-[#6c63ff]/5 transition-all text-sm'

  return (
    <div className="min-h-screen bg-[#0d0d1a] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">

        <div className="text-center mb-8">
          <p className="text-2xl font-black">Echo<span className="text-[#6c63ff]">Metrics</span></p>
          <p className="text-white/30 text-sm mt-1">Plataforma interna</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-7">
          <h1 className="text-white font-bold text-lg mb-5">Iniciar sesión</h1>

          <form onSubmit={handleLogin} className="space-y-3">
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="tu@echometrics.com"
              className={input}
              required
              autoComplete="email"
            />
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Contraseña"
              className={input}
              required
              autoComplete="current-password"
            />

            {error && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-400 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#6c63ff] hover:bg-[#5b52e8] disabled:opacity-50 transition-all py-3.5 text-white font-bold text-sm shadow-lg shadow-[#6c63ff]/20 mt-1"
            >
              {loading ? 'Entrando...' : 'Entrar →'}
            </button>
          </form>

          <p className="text-white/20 text-xs text-center mt-4">
            Solo para el equipo Echo Metrics · ¿Sin acceso? Escríbele a Jorge.
          </p>
        </div>
      </div>
    </div>
  )
}
