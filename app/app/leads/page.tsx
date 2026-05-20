'use client'

import { useEffect, useState, useCallback } from 'react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

type LeadStatus = 'new' | 'contacted' | 'qualified' | 'disqualified'

interface Lead {
  id: string; name: string; email: string; phone: string | null
  website_url: string; source: string; status: LeadStatus
  created_at: string; audit_report_url: string | null; converted_to: string | null
}
interface Service { id: string; name_es: string; category: string; price_usd: number; billing: string }

const STATUS_OPTS = [
  { value:'new',          label:'Nuevo',      color:'text-[#6c63ff] bg-[#6c63ff]/10 border-[#6c63ff]/30' },
  { value:'contacted',    label:'Contactado', color:'text-blue-400 bg-blue-500/10 border-blue-500/20' },
  { value:'qualified',    label:'Calificado', color:'text-green-400 bg-green-500/10 border-green-500/20' },
  { value:'disqualified', label:'Descartado', color:'text-white/30 bg-white/5 border-white/10' },
]

const CATEGORY_LABELS: Record<string, string> = {
  web_dev:'Desarrollo Web', technical_seo:'SEO Técnico',
  local_seo:'SEO Local', toast_pos:'Toast POS', crm_erp:'CRM/ERP',
}

const fmtUSD = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 0 })}`

function statusStyle(s: string) { return STATUS_OPTS.find(o => o.value === s)?.color ?? 'text-white/30 bg-white/5 border-white/10' }
function statusLabel(s: string) { return STATUS_OPTS.find(o => o.value === s)?.label ?? s }

export default function LeadsPage() {
  const [leads,    setLeads]    = useState<Lead[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [loading,  setLoading]  = useState(true)
  const [filter,   setFilter]   = useState<LeadStatus | 'all'>('all')
  const [updating, setUpdating] = useState<string | null>(null)

  // Modal de conversión
  const [convertLead, setConvertLead]       = useState<Lead | null>(null)
  const [selectedServices, setSelectedSvcs] = useState<string[]>([])
  const [converting, setConverting]         = useState(false)
  const [convertResult, setConvertResult]   = useState<{ portal_url: string; total_usd: number } | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const [lr, sr] = await Promise.all([
      fetch('/api/app/leads-list').then(r => r.json()),
      fetch('/api/app/catalog').then(r => r.json()),
    ])
    setLeads(lr.leads ?? [])
    setServices(sr.services ?? [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  async function updateStatus(id: string, status: LeadStatus) {
    setUpdating(id)
    await fetch(`/api/app/leads/${id}`, {
      method:'PATCH', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ status }),
    })
    setLeads(prev => prev.map(l => l.id === id ? { ...l, status } : l))
    setUpdating(null)
  }

  async function doConvert() {
    if (!convertLead || selectedServices.length === 0) return
    setConverting(true)
    const res = await fetch(`/api/app/leads/${convertLead.id}/convert`, {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ service_ids: selectedServices }),
    })
    const json = await res.json()
    if (res.ok) {
      setConvertResult({ portal_url: json.portal_url, total_usd: json.total_usd })
      await load()
    }
    setConverting(false)
  }

  function openConvert(lead: Lead) {
    setConvertLead(lead)
    setSelectedSvcs([])
    setConvertResult(null)
  }

  function toggleSvc(id: string) {
    setSelectedSvcs(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id])
  }

  const filtered = filter === 'all' ? leads : leads.filter(l => l.status === filter)
  const counts = STATUS_OPTS.reduce((acc, s) => {
    acc[s.value] = leads.filter(l => l.status === s.value).length; return acc
  }, {} as Record<string,number>)

  const selectedTotal = services.filter(s => selectedServices.includes(s.id))
    .reduce((sum, s) => sum + s.price_usd, 0)

  // Agrupar servicios por categoría
  const byCategory = services.reduce((acc, s) => {
    if (!acc[s.category]) acc[s.category] = []
    acc[s.category].push(s); return acc
  }, {} as Record<string, Service[]>)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-white/40 text-sm">CRM</p>
          <h1 className="text-2xl font-black text-white">Leads</h1>
        </div>
        <span className="text-white/30 text-sm">{leads.length} total</span>
      </div>

      {/* Filtros */}
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setFilter('all')}
          className={`text-xs px-3 py-1.5 rounded-full border transition-all font-medium ${
            filter==='all' ? 'bg-white/10 border-white/30 text-white' : 'border-white/10 text-white/40 hover:border-white/20'
          }`}
        >Todos ({leads.length})</button>
        {STATUS_OPTS.map(s => (
          <button key={s.value} onClick={() => setFilter(s.value as LeadStatus)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-all font-medium ${
              filter===s.value ? s.color : 'border-white/10 text-white/40 hover:border-white/20'
            }`}
          >{s.label} ({counts[s.value]??0})</button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-5 h-5 rounded-full border-2 border-[#6c63ff] border-t-transparent animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/25">Sin leads en este estado</div>
      ) : (
        <div className="space-y-2">
          {filtered.map(lead => (
            <div key={lead.id}
              className="rounded-xl border border-white/8 bg-white/[0.02] p-4 flex flex-wrap items-center gap-4"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                  <p className="text-white font-semibold text-sm">{lead.name}</p>
                  {lead.source.includes('no_website') && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 font-bold">Sin web</span>
                  )}
                  {lead.converted_to && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-green-500/15 text-green-400 font-bold">✓ Convertido</span>
                  )}
                </div>
                <p className="text-white/40 text-xs">{lead.email}{lead.phone ? ` · ${lead.phone}` : ''}</p>
                <p className="text-[#6c63ff]/70 text-xs mt-0.5">{lead.website_url}</p>
              </div>

              <p className="text-white/25 text-xs flex-shrink-0 hidden sm:block">
                {format(new Date(lead.created_at), "d MMM", { locale: es })}
              </p>

              {lead.audit_report_url && (
                <a href={lead.audit_report_url} target="_blank" rel="noopener noreferrer"
                  className="text-xs text-white/40 hover:text-white/70 transition-colors flex-shrink-0"
                >📄</a>
              )}

              {/* Botón convertir */}
              {!lead.converted_to && lead.status !== 'disqualified' && (
                <button onClick={() => openConvert(lead)}
                  className="text-xs px-3 py-1.5 rounded-lg border border-[#6c63ff]/30 bg-[#6c63ff]/10 text-[#a5b4fc] hover:bg-[#6c63ff]/20 transition-all font-bold flex-shrink-0"
                >
                  + Convertir
                </button>
              )}

              {/* Estado */}
              <div className="flex-shrink-0">
                <select value={lead.status} disabled={updating===lead.id}
                  onChange={e => updateStatus(lead.id, e.target.value as LeadStatus)}
                  className={`text-xs font-bold px-2.5 py-1 rounded-full border cursor-pointer bg-transparent disabled:opacity-50 ${statusStyle(lead.status)}`}
                >
                  {STATUS_OPTS.map(s => (
                    <option key={s.value} value={s.value} className="bg-[#1a1a2e] text-white">{s.label}</option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Modal convertir lead ── */}
      {convertLead && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0d0d1a] border border-white/15 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 space-y-5">

              {convertResult ? (
                // ── Resultado exitoso ──
                <div className="text-center space-y-4">
                  <div className="text-5xl">🎉</div>
                  <h2 className="text-white font-black text-xl">¡Cliente creado!</h2>
                  <p className="text-white/50 text-sm">
                    Se creó el cliente, el deal y se generó el portal del cliente.
                  </p>
                  <div className="rounded-xl border border-[#6c63ff]/30 bg-[#6c63ff]/10 p-4">
                    <p className="text-white/60 text-xs mb-1">Portal del cliente</p>
                    <p className="text-[#a5b4fc] text-sm font-mono break-all">{convertResult.portal_url}</p>
                    <p className="text-white/30 text-xs mt-2">
                      Comparte este link con {convertLead.name} para que vea su proyecto.
                    </p>
                  </div>
                  <p className="text-white font-bold">Deal: {fmtUSD(convertResult.total_usd)} USD</p>
                  <div className="flex gap-3 justify-center">
                    <button onClick={() => { navigator.clipboard.writeText(convertResult.portal_url) }}
                      className="text-sm px-4 py-2 rounded-xl border border-[#6c63ff]/30 text-[#a5b4fc] hover:bg-[#6c63ff]/10 transition-all"
                    >📋 Copiar link</button>
                    <button onClick={() => setConvertLead(null)}
                      className="text-sm px-4 py-2 rounded-xl bg-[#6c63ff] text-white hover:bg-[#5b52e8] transition-all"
                    >Cerrar</button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-white font-bold text-lg">Convertir en cliente</h2>
                      <p className="text-white/40 text-xs">{convertLead.name} · {convertLead.website_url}</p>
                    </div>
                    <button onClick={() => setConvertLead(null)} className="text-white/30 hover:text-white/70 text-xl">×</button>
                  </div>

                  <p className="text-white/50 text-sm">Selecciona los servicios para este cliente:</p>

                  {Object.entries(byCategory).map(([cat, svcs]) => (
                    <div key={cat}>
                      <p className="text-white/30 text-xs font-bold uppercase tracking-wide mb-2">
                        {CATEGORY_LABELS[cat] ?? cat}
                      </p>
                      <div className="space-y-1.5">
                        {svcs.map(s => (
                          <button key={s.id} onClick={() => toggleSvc(s.id)}
                            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-sm transition-all ${
                              selectedServices.includes(s.id)
                                ? 'border-[#6c63ff]/60 bg-[#6c63ff]/15 text-white'
                                : 'border-white/8 bg-white/[0.02] text-white/60 hover:border-white/20'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              {selectedServices.includes(s.id) && <span className="text-[#6c63ff]">✓</span>}
                              {s.name_es}
                              {s.billing === 'monthly_retainer' && (
                                <span className="text-[10px] text-amber-400/70">/mes</span>
                              )}
                            </span>
                            <span className={`font-bold text-xs ${selectedServices.includes(s.id) ? 'text-[#6c63ff]' : 'text-white/30'}`}>
                              {fmtUSD(s.price_usd)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}

                  {selectedServices.length > 0 && (
                    <div className="rounded-xl border border-white/10 bg-white/5 p-3 flex items-center justify-between">
                      <p className="text-white/60 text-sm">{selectedServices.length} servicio{selectedServices.length>1?'s':''} seleccionado{selectedServices.length>1?'s':''}</p>
                      <p className="text-white font-black">{fmtUSD(selectedTotal)} USD</p>
                    </div>
                  )}

                  <button onClick={doConvert} disabled={converting || selectedServices.length === 0}
                    className="w-full py-3.5 rounded-xl bg-[#6c63ff] hover:bg-[#5b52e8] text-white font-bold disabled:opacity-50 transition-all"
                  >
                    {converting ? 'Creando cliente...' : `Crear cliente + deal → ${fmtUSD(selectedTotal)}`}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
