'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'

type DealStage = 'new_lead' | 'contacted' | 'audit_sent' | 'negotiation' | 'won' | 'lost'

interface DealService {
  price_usd: number; quantity: number
  service: { name_es: string; billing: string } | null
}
interface Deal {
  id: string; title: string; value_usd: number; stage: DealStage
  created_at: string; won_at: string | null; notes: string | null
  stripe_payment_link: string | null
  client: { id: string; company_name: string; website_url: string | null; portal_token: string } | null
  services: DealService[]
}

const STAGES: { key: DealStage; label: string; color: string; bg: string }[] = [
  { key: 'new_lead',    label: 'Nuevo',          color: 'text-white/50',  bg: 'border-white/10 bg-white/[0.02]' },
  { key: 'contacted',   label: 'Contactado',     color: 'text-blue-400',  bg: 'border-blue-500/20 bg-blue-500/5' },
  { key: 'audit_sent',  label: 'Auditoría env.', color: 'text-purple-400',bg: 'border-purple-500/20 bg-purple-500/5' },
  { key: 'negotiation', label: 'Negociando',     color: 'text-amber-400', bg: 'border-amber-500/20 bg-amber-500/5' },
  { key: 'won',         label: 'Ganado ✓',       color: 'text-green-400', bg: 'border-green-500/20 bg-green-500/5' },
  { key: 'lost',        label: 'Perdido',        color: 'text-red-400',   bg: 'border-red-500/10 bg-white/[0.01]' },
]

const fmtUSD = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 0 })}`

export default function DealsPage() {
  const router = useRouter()
  const [deals, setDeals]         = useState<Deal[]>([])
  const [loading, setLoading]     = useState(true)
  const [acting, setActing]       = useState<string | null>(null)
  const [filter, setFilter]       = useState<DealStage | 'all'>('all')
  const [payLinks, setPayLinks]   = useState<Record<string, string>>({})
  const [copied, setCopied]       = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const d = await fetch('/api/app/deals').then(r => r.json())
    setDeals(d.deals ?? [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  async function updateStage(id: string, stage: DealStage) {
    setActing(id)
    await fetch('/api/app/deals', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, stage }),
    })
    await load(); setActing(null)
  }

  async function markWon(deal: Deal) {
    setActing(deal.id)
    const res = await fetch(`/api/app/deals/${deal.id}/won`, { method: 'POST' })
    const json = await res.json()
    if (json.portal_url) {
      alert(`✅ Proyecto creado (${json.tasks_created} tareas)\n\nPortal del cliente:\n${json.portal_url}`)
    }
    await load(); setActing(null)
  }

  async function generatePaymentLink(deal: Deal, sendToClient: boolean) {
    setActing(deal.id)
    const res = await fetch(`/api/app/deals/${deal.id}/payment-link`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ send_to_client: sendToClient }),
    })
    const json = await res.json()
    if (json.payment_url) {
      setPayLinks(prev => ({ ...prev, [deal.id]: json.payment_url }))
      if (json.sent_to_telegram) {
        alert('✅ Link enviado al cliente por Telegram')
      }
    } else if (json.error) {
      const hint = json.error.toLowerCase().includes('stripe') || json.error.toLowerCase().includes('no se pudo')
        ? '\n\nVerifica la clave de Stripe en .env.local'
        : ''
      alert('❌ ' + json.error + hint)
    }
    await load(); setActing(null)
  }

  function copyLink(dealId: string, url: string) {
    navigator.clipboard.writeText(url)
    setCopied(dealId)
    setTimeout(() => setCopied(null), 2000)
  }

  const filtered = filter === 'all' ? deals : deals.filter(d => d.stage === filter)
  const totals   = STAGES.reduce((acc, s) => {
    acc[s.key] = {
      count: deals.filter(d => d.stage === s.key).length,
      value: deals.filter(d => d.stage === s.key).reduce((s, d) => s + d.value_usd, 0),
    }
    return acc
  }, {} as Record<string, { count: number; value: number }>)

  const totalPipeline = deals
    .filter(d => !['won','lost'].includes(d.stage))
    .reduce((s, d) => s + d.value_usd, 0)

  const stageInfo = (key: DealStage) => STAGES.find(s => s.key === key)!

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-white/40 text-sm">CRM</p>
          <h1 className="text-2xl font-black text-white">Deals</h1>
        </div>
        <div className="text-right">
          <p className="text-[#6c63ff] font-black text-xl">{fmtUSD(totalPipeline)}</p>
          <p className="text-white/25 text-xs">pipeline activo</p>
        </div>
      </div>

      {/* Resumen por etapa */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {STAGES.map(s => (
          <button key={s.key} onClick={() => setFilter(filter === s.key ? 'all' : s.key)}
            className={`rounded-xl border p-3 text-center transition-all ${
              filter === s.key ? s.bg + ' ring-1 ring-white/20' : 'border-white/8 bg-white/[0.02] hover:border-white/15'
            }`}
          >
            <p className={`font-black text-lg ${s.color}`}>{totals[s.key]?.count ?? 0}</p>
            <p className="text-white/30 text-[10px] mt-0.5 leading-tight">{s.label}</p>
            {(totals[s.key]?.value ?? 0) > 0 && (
              <p className={`text-[10px] font-bold mt-0.5 ${s.color}`}>
                {fmtUSD(totals[s.key]?.value ?? 0)}
              </p>
            )}
          </button>
        ))}
      </div>

      {/* Lista de deals */}
      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-5 h-5 rounded-full border-2 border-[#6c63ff] border-t-transparent animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/25">Sin deals en este estado</div>
      ) : (
        <div className="space-y-2">
          {filtered.map(deal => {
            const st = stageInfo(deal.stage)
            return (
              <div key={deal.id} className={`rounded-xl border p-4 transition-all ${st.bg}`}>
                <div className="flex items-start gap-4 flex-wrap">
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-white font-bold text-sm">{deal.client?.company_name ?? '—'}</p>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${st.color} ${st.bg}`}>
                        {st.label}
                      </span>
                    </div>
                    <p className="text-white/40 text-xs">{deal.title}</p>
                    {deal.client?.website_url && (
                      <p className="text-[#6c63ff]/50 text-xs">{deal.client.website_url}</p>
                    )}
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {(deal.services ?? []).map((ds, i) => (
                        <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/40">
                          {ds.service?.name_es ?? '—'}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <p className="text-white font-black text-lg">{fmtUSD(deal.value_usd)}</p>

                    {/* Acciones del deal */}
                    {!['won','lost'].includes(deal.stage) && (
                      <div className="flex gap-1.5 flex-wrap justify-end">

                        {/* Cambiar etapa */}
                        {STAGES.filter(s => !['won','lost'].includes(s.key) && s.key !== deal.stage)
                          .slice(0, 2).map(s => (
                          <button key={s.key} onClick={() => updateStage(deal.id, s.key)}
                            disabled={acting === deal.id}
                            className="text-[10px] px-2.5 py-1 rounded-lg border border-white/10 text-white/40 hover:border-white/25 hover:text-white/70 transition-all disabled:opacity-50"
                          >
                            → {s.label}
                          </button>
                        ))}

                        {/* Payment link */}
                        {deal.stripe_payment_link || payLinks[deal.id] ? (
                          <button
                            onClick={() => copyLink(deal.id, deal.stripe_payment_link ?? payLinks[deal.id])}
                            className="text-[10px] px-3 py-1.5 rounded-lg bg-blue-500/15 border border-blue-500/30 text-blue-400 hover:bg-blue-500/25 transition-all font-bold"
                          >
                            {copied === deal.id ? '✓ Copiado!' : '🔗 Copiar link de pago'}
                          </button>
                        ) : (
                          <button
                            onClick={() => generatePaymentLink(deal, !!(deal.client as unknown as { telegram_chat_id?: number })?.telegram_chat_id)}
                            disabled={acting === deal.id}
                            className="text-[10px] px-3 py-1.5 rounded-lg bg-blue-500/15 border border-blue-500/30 text-blue-400 hover:bg-blue-500/25 transition-all font-bold disabled:opacity-50"
                          >
                            {acting === deal.id ? '...' : '💳 Generar link de pago'}
                          </button>
                        )}

                        <button onClick={() => updateStage(deal.id, 'lost')}
                          disabled={acting === deal.id}
                          className="text-[10px] px-2.5 py-1 rounded-lg border border-red-500/20 text-red-400/60 hover:bg-red-500/10 transition-all disabled:opacity-50"
                        >
                          Perder
                        </button>
                        <button onClick={() => markWon(deal)}
                          disabled={acting === deal.id}
                          className="text-[10px] px-3 py-1.5 rounded-lg bg-green-500/15 border border-green-500/30 text-green-400 hover:bg-green-500/25 transition-all font-bold disabled:opacity-50"
                        >
                          {acting === deal.id ? '...' : '✓ Cerrar ganado'}
                        </button>
                      </div>
                    )}

                    {/* Link de pago existente */}
                    {(deal.stripe_payment_link || payLinks[deal.id]) && !['won','lost'].includes(deal.stage) && (
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] text-blue-400/60">Link generado ✓</span>
                        <a href={deal.stripe_payment_link ?? payLinks[deal.id]} target="_blank" rel="noopener noreferrer"
                          className="text-[10px] text-[#6c63ff]/60 hover:text-[#6c63ff] transition-colors"
                        >
                          Abrir →
                        </a>
                      </div>
                    )}

                    {deal.stage === 'won' && deal.client?.portal_token && (
                      <a href={`/portal?token=${deal.client.portal_token}`} target="_blank"
                        className="text-[10px] text-[#6c63ff]/60 hover:text-[#6c63ff] transition-colors"
                      >
                        🔗 Portal cliente
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
