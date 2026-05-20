'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'

export default function Finanzas2FAPage() {
  const router                          = useRouter()
  const [otp,         setOtp]           = useState(['', '', '', '', '', ''])
  const [step,        setStep]          = useState<'request' | 'verify'>('request')
  const [busy,        setBusy]          = useState(false)
  const [error,       setError]         = useState<string | null>(null)
  const [countdown,   setCountdown]     = useState(0)
  const inputRefs                       = useRef<(HTMLInputElement | null)[]>([])

  // Countdown para reenvío
  useEffect(() => {
    if (countdown <= 0) return
    const t = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(t)
  }, [countdown])

  async function requestOTP() {
    setBusy(true); setError(null)
    const res  = await fetch('/api/app/finanzas/2fa/request', { method: 'POST' })
    const json = await res.json()
    if (!res.ok) { setError(json.error); setBusy(false); return }
    setStep('verify')
    setCountdown(120)  // 2 min para reenvío
    setBusy(false)
    setTimeout(() => inputRefs.current[0]?.focus(), 100)
  }

  async function verifyOTP() {
    const code = otp.join('')
    if (code.length < 6) return
    setBusy(true); setError(null)
    const res  = await fetch('/api/app/finanzas/2fa/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ otp: code }),
    })
    const json = await res.json()
    if (!res.ok) { setError(json.error); setBusy(false); setOtp(['','','','','','']); inputRefs.current[0]?.focus(); return }
    router.push('/app/finanzas')
  }

  function handleDigit(index: number, value: string) {
    const digit = value.replace(/\D/g, '').slice(-1)
    const next  = [...otp]
    next[index] = digit
    setOtp(next)
    if (digit && index < 5) inputRefs.current[index + 1]?.focus()
    if (index === 5 && digit) {
      // Auto-verify when last digit entered
      setTimeout(() => {
        const code = next.join('')
        if (code.length === 6) verifyOTP()
      }, 50)
    }
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
    if (e.key === 'Enter' && otp.join('').length === 6) verifyOTP()
  }

  function handlePaste(e: React.ClipboardEvent) {
    e.preventDefault()
    const digits = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (digits.length === 6) {
      setOtp(digits.split(''))
      inputRefs.current[5]?.focus()
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a14] flex items-center justify-center px-4">
      {/* Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-[#6c63ff]/8 blur-[120px]" />
      </div>

      <div className="relative w-full max-w-sm">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#6c63ff]/15 border border-[#6c63ff]/20 mb-4">
            <span className="text-2xl">🔐</span>
          </div>
          <h1 className="text-2xl font-black text-white">
            Echo<span className="text-[#6c63ff]">Metrics</span>
            <span className="block text-base text-white/40 font-normal mt-1">Módulo Financiero</span>
          </h1>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-8">
          {step === 'request' ? (
            <>
              <h2 className="text-white font-bold text-lg mb-2">Verificación en dos pasos</h2>
              <p className="text-white/50 text-sm mb-6">
                Para acceder al módulo financiero necesitas verificar tu identidad mediante un código enviado a tu Telegram.
              </p>
              <div className="rounded-xl border border-[#6c63ff]/20 bg-[#6c63ff]/5 p-4 mb-6 flex items-start gap-3">
                <span className="text-xl mt-0.5">📱</span>
                <div>
                  <p className="text-white/70 text-sm font-medium">Código por Telegram</p>
                  <p className="text-white/40 text-xs mt-0.5">Recibirás 6 dígitos en @EchoMx_Bot · Válido 10 min</p>
                </div>
              </div>
              {error && <p className="text-red-400 text-xs mb-4 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">{error}</p>}
              <button onClick={requestOTP} disabled={busy}
                className="w-full bg-[#6c63ff] hover:bg-[#5a54e6] disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-colors">
                {busy ? 'Enviando…' : 'Enviar código a Telegram'}
              </button>
            </>
          ) : (
            <>
              <h2 className="text-white font-bold text-lg mb-2">Ingresa el código</h2>
              <p className="text-white/50 text-sm mb-6">
                Revisa tu Telegram (<strong className="text-white/70">@EchoMx_Bot</strong>) y escribe el código de 6 dígitos.
              </p>

              {/* OTP Input */}
              <div className="flex gap-2 justify-center mb-6" onPaste={handlePaste}>
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    ref={el => { inputRefs.current[i] = el }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleDigit(i, e.target.value)}
                    onKeyDown={e => handleKeyDown(i, e)}
                    className={`w-11 h-14 text-center text-xl font-black rounded-xl border transition-all focus:outline-none ${
                      digit
                        ? 'border-[#6c63ff] bg-[#6c63ff]/15 text-white'
                        : 'border-white/15 bg-white/5 text-white/60 focus:border-[#6c63ff]/50'
                    }`}
                  />
                ))}
              </div>

              {error && <p className="text-red-400 text-xs mb-4 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">{error}</p>}

              <button onClick={verifyOTP} disabled={busy || otp.join('').length < 6}
                className="w-full bg-[#6c63ff] hover:bg-[#5a54e6] disabled:opacity-40 text-white font-bold py-3 rounded-xl transition-colors mb-3">
                {busy ? 'Verificando…' : 'Verificar y acceder'}
              </button>

              <button
                onClick={() => { setStep('request'); setOtp(['','','','','','']); setError(null) }}
                disabled={countdown > 0}
                className="w-full text-white/30 hover:text-white/60 text-xs py-2 transition-colors disabled:cursor-not-allowed"
              >
                {countdown > 0 ? `Reenviar en ${countdown}s` : 'Reenviar código'}
              </button>
            </>
          )}
        </div>

        <p className="text-center text-white/20 text-xs mt-6">
          Sesión válida por 4 horas · Acceso restringido
        </p>
      </div>
    </div>
  )
}
