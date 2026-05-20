'use client'

import { useEffect, useState } from 'react'
import type { Requisition } from '@/app/api/developers/route'
import {
  TIERS,
  PAYOUT_EXAMPLES,
  getMaxConcurrent,
  getNextUnlock,
  type TierKey,
} from '@/lib/developer/subscriptions'

const SKILL_OPTIONS = [
  'React / Next.js', 'WordPress / PHP', 'Node.js', 'TypeScript',
  'SEO Técnico', 'Diseño UI/UX', 'Tailwind CSS', 'Supabase / PostgreSQL',
  'APIs REST', 'Otro',
]

const HOURS_OPTIONS = [
  { value: '5-10',  label: '5–10 hrs/semana  — proyectos puntuales' },
  { value: '10-20', label: '10–20 hrs/semana  — medio tiempo' },
  { value: '20-30', label: '20–30 hrs/semana  — casi completo' },
  { value: '30+',   label: '30+ hrs/semana    — tiempo completo' },
]

type FormState = 'idle' | 'loading' | 'success' | 'error'
type Tab = 'tareas' | 'planes' | 'registro'

// ── Cómo se ve el escalado ─────────────────────────────────────
const SCALE_STEPS = [0, 1, 3, 5].map(n => ({
  completed: n,
  maxConcurrent: getMaxConcurrent(n),
  next: getNextUnlock(n),
}))

export default function DeveloperSection() {
  const [requisitions, setRequisitions] = useState<Requisition[]>([])
  const [tab, setTab]                   = useState<Tab>('tareas')
  const [formState, setFormState]       = useState<FormState>('idle')
  const [errorMsg, setErrorMsg]         = useState('')

  const [name,      setName]      = useState('')
  const [email,     setEmail]     = useState('')
  const [tg,        setTg]        = useState('')
  const [portfolio, setPortfolio] = useState('')
  const [skills,    setSkills]    = useState<string[]>([])
  const [hoursWeek, setHoursWeek] = useState('')
  const [message,   setMessage]   = useState('')

  useEffect(() => {
    fetch('/api/developers').then(r => r.json()).then(d => setRequisitions(d.requisitions ?? [])).catch(() => {})
  }, [])

  function toggleSkill(s: string) {
    setSkills(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name || !email || skills.length === 0 || !hoursWeek) {
      setErrorMsg('Completa los campos requeridos y selecciona al menos una habilidad.')
      return
    }
    setFormState('loading'); setErrorMsg('')
    try {
      const res = await fetch('/api/developers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, telegram: tg, skills, hours_week: hoursWeek, portfolio_url: portfolio, message }),
      })
      if (!res.ok) throw new Error()
      setFormState('success')
    } catch {
      setFormState('error')
      setErrorMsg('Ocurrió un error. Intenta de nuevo.')
    }
  }

  const input = 'w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-white/25 focus:outline-none focus:border-[#6c63ff]/60 focus:bg-[#6c63ff]/5 transition-all text-sm'

  return (
    <section className="py-24 px-4" id="desarrolladores">
      <div className="mx-auto max-w-5xl">

        {/* ── Header ── */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#6c63ff]/30 bg-[#6c63ff]/10 px-4 py-1.5 text-[#6c63ff] text-sm font-medium mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#6c63ff] animate-pulse" />
            Equipo en crecimiento · Posiciones abiertas
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
            ¿Eres desarrollador?
            <br /><span className="text-[#6c63ff]">Trabaja con nosotros</span>
          </h2>
          <p className="text-white/40 max-w-xl mx-auto text-sm">
            Pagamos en dólares, proyectos bien definidos y tú defines el ritmo.
            Entre más proyectos completes, más puedes tomar al mismo tiempo.
          </p>
        </div>

        {/* ── Tabs ── */}
        <div className="flex gap-1 rounded-xl border border-white/10 bg-white/5 p-1 mb-8 max-w-sm mx-auto">
          {([
            { key: 'tareas',   label: 'Tareas' },
            { key: 'planes',   label: 'Planes y pago' },
            { key: 'registro', label: 'Registrarme' },
          ] as { key: Tab; label: string }[]).map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 rounded-lg py-2 text-xs font-bold transition-all ${
                tab === t.key
                  ? 'bg-[#6c63ff] text-white shadow-lg shadow-[#6c63ff]/20'
                  : 'text-white/40 hover:text-white/70'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ═══════════════════════════════════════════════════════
            TAB: TAREAS DISPONIBLES
        ═══════════════════════════════════════════════════════ */}
        {tab === 'tareas' && (
          <div className="grid sm:grid-cols-2 gap-5">
            {requisitions.map(req => (
              <div key={req.id}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 hover:border-[#6c63ff]/40 hover:bg-[#6c63ff]/5 transition-all"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <h3 className="text-white font-bold text-base leading-snug">{req.title}</h3>
                  <span className="flex-shrink-0 text-xs font-bold px-2.5 py-1 rounded-full bg-green-500/15 border border-green-500/30 text-green-400">
                    Abierto
                  </span>
                </div>
                <p className="text-white/40 text-sm leading-relaxed mb-4">{req.description}</p>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {req.skills.map(s => (
                    <span key={s} className="text-xs px-2.5 py-1 rounded-full border border-[#6c63ff]/30 bg-[#6c63ff]/10 text-[#a5b4fc]">
                      {s}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-4 pt-3 border-t border-white/8">
                  <p className="text-[#6c63ff] font-black text-lg leading-none">
                    ${req.pay_min}–${req.pay_max}
                    <span className="text-white/30 font-normal text-xs ml-1">USD/hr</span>
                  </p>
                  <div className="h-5 w-px bg-white/10" />
                  <p className="text-white/40 text-xs">{req.hours_label}</p>
                </div>
              </div>
            ))}
            <div className="sm:col-span-2 text-center pt-4">
              <button
                onClick={() => setTab('registro')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#6c63ff] hover:bg-[#5b52e8] transition-all px-7 py-3.5 text-white font-bold text-sm shadow-lg shadow-[#6c63ff]/20"
              >
                👨‍💻 Registrarme para tomar tareas →
              </button>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════
            TAB: PLANES Y MODELO DE PAGO
        ═══════════════════════════════════════════════════════ */}
        {tab === 'planes' && (
          <div className="space-y-10">

            {/* ── Tiers de suscripción ── */}
            <div>
              <h3 className="text-white font-bold text-lg mb-1 text-center">Planes de suscripción</h3>
              <p className="text-white/40 text-sm text-center mb-6">
                Empiezas en Starter. A medida que completas proyectos, desbloqueas más capacidad.
              </p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {(Object.values(TIERS) as (typeof TIERS)[TierKey][]).map(tier => (
                  <div key={tier.key}
                    className={`rounded-2xl border p-5 flex flex-col relative ${
                      tier.comingSoon
                        ? 'border-white/8 bg-white/[0.02] opacity-60'
                        : tier.highlight
                        ? 'border-[#6c63ff]/60 bg-[#6c63ff]/10'
                        : 'border-white/10 bg-white/[0.03]'
                    }`}
                  >
                    {tier.comingSoon && (
                      <span className="absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-white/40">
                        Próximamente
                      </span>
                    )}
                    {tier.highlight && !tier.comingSoon && (
                      <span className="absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#6c63ff] text-white">
                        Popular
                      </span>
                    )}
                    <div className="text-2xl mb-2">{tier.emoji}</div>
                    <div className="text-white font-black text-sm mb-0.5">{tier.name}</div>
                    <div className="mb-3">
                      {tier.priceMonthly > 0 ? (
                        <>
                          <span className="text-[#6c63ff] font-black text-2xl">${tier.priceMonthly}</span>
                          <span className="text-white/30 text-xs">/mes</span>
                        </>
                      ) : (
                        <span className="text-white/40 text-sm">Precio a consultar</span>
                      )}
                    </div>
                    <p className="text-white/30 text-[11px] mb-3">{tier.limitLabel}</p>
                    {tier.unlockAt !== null && (
                      <p className="text-amber-400/70 text-[10px] mb-3 leading-snug">
                        🔓 Se desbloquea al completar {tier.unlockAt} proyecto{tier.unlockAt > 1 ? 's' : ''} en el mes
                      </p>
                    )}
                    <ul className="space-y-1.5 mt-auto">
                      {tier.features.map(f => (
                        <li key={f} className="flex items-start gap-1.5 text-[11px] text-white/50">
                          <span className="text-[#6c63ff] mt-0.5 flex-shrink-0">✓</span>
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Sistema de escalado ── */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <h3 className="text-white font-bold text-base mb-1">¿Cómo funciona el escalado?</h3>
              <p className="text-white/40 text-sm mb-5">
                El límite de proyectos simultáneos sube automáticamente conforme demuestras que puedes entregar.
              </p>
              <div className="flex flex-wrap gap-3">
                {SCALE_STEPS.map((step, i) => (
                  <div key={i} className="flex-1 min-w-[120px] rounded-xl border border-white/10 p-4 text-center">
                    <div className="text-white/30 text-xs mb-1">
                      {step.completed === 0 ? 'Al comenzar' : `${step.completed} completado${step.completed > 1 ? 's' : ''} /mes`}
                    </div>
                    <div className="text-[#6c63ff] font-black text-xl">
                      {step.maxConcurrent > 10 ? '∞' : step.maxConcurrent}
                    </div>
                    <div className="text-white/40 text-[10px] mt-0.5">
                      proyecto{step.maxConcurrent !== 1 ? 's' : ''} activo{step.maxConcurrent !== 1 ? 's' : ''}
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-white/25 text-xs mt-4">
                * A partir de 5 proyectos/mes con menos de 160 hrs totales se activa el tier Agencia (próximamente).
              </p>
            </div>

            {/* ── Calculadora de pago ── */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <h3 className="text-white font-bold text-base mb-1">¿Cuánto ganas por proyecto?</h3>
              <p className="text-white/40 text-sm mb-5">
                Deducimos el fee de Stripe + $15 de overhead. Echo Metrics se queda el 30% de lo que queda. Tú recibes el 70%.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left text-white/40 text-xs font-bold pb-3 pr-4">Proyecto</th>
                      <th className="text-right text-white/40 text-xs font-bold pb-3 px-3">Precio cliente</th>
                      <th className="text-right text-white/40 text-xs font-bold pb-3 px-3">Stripe + gastos</th>
                      <th className="text-right text-white/40 text-xs font-bold pb-3 px-3">Echo (30%)</th>
                      <th className="text-right text-[#6c63ff] text-xs font-bold pb-3 pl-3">Dev recibe</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PAYOUT_EXAMPLES.map((ex, i) => (
                      <tr key={i} className="border-b border-white/5">
                        <td className="py-3 pr-4 text-white/70 text-xs">{ex.label}</td>
                        <td className="py-3 px-3 text-right text-white/50 text-xs">${ex.price}</td>
                        <td className="py-3 px-3 text-right text-red-400/60 text-xs">
                          −${(ex.breakdown.stripeFee + ex.breakdown.overhead).toFixed(2)}
                        </td>
                        <td className="py-3 px-3 text-right text-amber-400/60 text-xs">
                          −${ex.breakdown.echoCommission.toFixed(2)}
                        </td>
                        <td className="py-3 pl-3 text-right">
                          <span className="text-[#6c63ff] font-black">${ex.breakdown.devPayout.toFixed(2)}</span>
                          <span className="text-white/25 text-[10px] ml-1">({ex.breakdown.devPayoutPct}%)</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-white/20 text-xs mt-4">
                La suscripción mensual (Starter $29 · Pro $79) se descuenta al momento de aceptar tu primer proyecto del mes.
              </p>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════
            TAB: REGISTRO
        ═══════════════════════════════════════════════════════ */}
        {tab === 'registro' && (
          formState === 'success' ? (
            <div className="rounded-2xl border border-green-500/30 bg-green-500/10 p-8 text-center max-w-lg mx-auto">
              <div className="text-4xl mb-3">✅</div>
              <h3 className="text-white font-bold text-lg mb-2">¡Solicitud enviada!</h3>
              <p className="text-white/50 text-sm">
                Revisamos tu perfil y te contactamos por email o Telegram en 1–3 días hábiles.
                Cuando sea aprobado, podrás tomar tareas del grupo directamente.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8 max-w-2xl mx-auto">
              <h3 className="text-white font-bold text-lg mb-1">Registra tu perfil</h3>
              <p className="text-white/40 text-sm mb-6">
                Empiezas en <strong className="text-white/70">Plan Starter ($29/mes)</strong> con 1 proyecto activo.
                A medida que entregas, se desbloquean más.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-white/40 text-xs mb-1.5 block">Nombre *</label>
                    <input value={name} onChange={e => setName(e.target.value)} placeholder="Tu nombre completo" className={input} required />
                  </div>
                  <div>
                    <label className="text-white/40 text-xs mb-1.5 block">Email *</label>
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="tu@email.com" className={input} required />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-white/40 text-xs mb-1.5 block">Telegram (opcional)</label>
                    <input value={tg} onChange={e => setTg(e.target.value)} placeholder="@tu_usuario" className={input} />
                  </div>
                  <div>
                    <label className="text-white/40 text-xs mb-1.5 block">Portfolio / GitHub (opcional)</label>
                    <input value={portfolio} onChange={e => setPortfolio(e.target.value)} placeholder="github.com/tu-usuario" className={input} />
                  </div>
                </div>
                <div>
                  <label className="text-white/40 text-xs mb-2 block">Habilidades * (selecciona todas las que apliquen)</label>
                  <div className="flex flex-wrap gap-2">
                    {SKILL_OPTIONS.map(s => (
                      <button key={s} type="button" onClick={() => toggleSkill(s)}
                        className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                          skills.includes(s)
                            ? 'border-[#6c63ff] bg-[#6c63ff]/20 text-[#a5b4fc] font-bold'
                            : 'border-white/15 bg-white/5 text-white/40 hover:border-white/30'
                        }`}
                      >
                        {skills.includes(s) ? '✓ ' : ''}{s}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-white/40 text-xs mb-1.5 block">Disponibilidad semanal *</label>
                  <select value={hoursWeek} onChange={e => setHoursWeek(e.target.value)} className={`${input} cursor-pointer`} required>
                    <option value="" disabled className="bg-[#1a1a2e]">Selecciona tu disponibilidad</option>
                    {HOURS_OPTIONS.map(o => <option key={o.value} value={o.value} className="bg-[#1a1a2e]">{o.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-white/40 text-xs mb-1.5 block">Cuéntanos de ti (opcional)</label>
                  <textarea value={message} onChange={e => setMessage(e.target.value)}
                    placeholder="Años de experiencia, proyectos relevantes..."
                    rows={3} className={`${input} resize-none`}
                  />
                </div>

                {errorMsg && (
                  <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-400 text-sm">{errorMsg}</div>
                )}

                <button type="submit" disabled={formState === 'loading'}
                  className="w-full rounded-xl bg-[#6c63ff] hover:bg-[#5b52e8] active:scale-[0.98] disabled:opacity-50 transition-all py-4 text-white font-bold shadow-lg shadow-[#6c63ff]/20"
                >
                  {formState === 'loading' ? 'Enviando...' : 'Enviar solicitud →'}
                </button>
                <p className="text-center text-white/25 text-xs">
                  Plan Starter ($29/mes) se activa cuando aceptes tu primer proyecto · Sin compromisos previos
                </p>
              </form>
            </div>
          )
        )}
      </div>
    </section>
  )
}
