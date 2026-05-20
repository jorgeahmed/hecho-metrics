'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import type { FiscalInfo, InvoiceInfo, ComplianceResult } from '@/lib/finance/compliance'
import { CHECK_LABELS } from '@/lib/finance/compliance'

// ─── Types ────────────────────────────────────────────────────────────────────

interface Dev { id: string; name: string; email: string; telegram: string | null }
interface AuditEntry { id: string; actor: string; action: string; metadata: Record<string, unknown> | null; created_at: string }

interface Payment {
  id: string
  title: string
  status: string
  pay_usd: number
  project_price_usd: number | null
  client_authorized_at: string
  payment_locked: boolean
  payment_lock_reason: string | null
  payment_lock_at: string | null
  dev: Dev | null
  fiscal: FiscalInfo | null
  invoice: InvoiceInfo | null
  compliance: ComplianceResult
  audit_log: AuditEntry[]
  project: { id: string; name: string; client: { company_name: string; contact_name: string; email: string } | null } | null
}

interface RecentPayment {
  id: string
  title: string
  pay_usd: number
  paid_at: string
  dev: { name: string } | null
  project: { name: string; client: { company_name: string } | null } | null
}

interface Stats { locked: number; pending: number; totalPaidMonth: number }

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ACTION_LABELS: Record<string, string> = {
  payment_approved:            '✅ Pago aprobado',
  payment_rejected:            '❌ Pago rechazado',
  payment_locked:              '🔒 Bloqueado',
  payment_unlocked:            '🔓 Desbloqueado',
  invoice_submitted:           '📄 Factura enviada',
  invoice_approved:            '✅ Factura aprobada',
  invoice_rejected:            '❌ Factura rechazada',
  approve_blocked_compliance:  '⚠️ Intento — docs incompletos',
  unauthorized_approve_attempt:'🚨 Intento no autorizado',
}

const fmtUSD = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const fmtDate = (s: string) => format(new Date(s), "d MMM yyyy HH:mm", { locale: es })

// ─── Compliance badge ─────────────────────────────────────────────────────────

function ComplianceBadge({ c }: { c: ComplianceResult }) {
  if (c.ok) return <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-green-500/15 text-green-400 border border-green-500/20">✓ Completo</span>
  return (
    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/20">
      {c.score}/7 requisitos
    </span>
  )
}

// ─── Checklist ────────────────────────────────────────────────────────────────

function ComplianceChecklist({ compliance }: { compliance: ComplianceResult }) {
  const checks = compliance.checks
  const items: [keyof typeof checks, string][] = [
    ['rfc',               'RFC'],
    ['razon_social',      'Razón Social'],
    ['clabe',             'CLABE bancaria'],
    ['invoice_submitted', 'Factura enviada'],
    ['invoice_amount_ok', 'Monto coincide'],
    ['invoice_rfc_ok',    'RFC en factura'],
    ['invoice_approved',  'Factura aprobada'],
  ]
  return (
    <div className="grid grid-cols-2 gap-1 mt-3">
      {items.map(([key, label]) => (
        <div key={key} className={`flex items-center gap-1.5 text-xs px-2 py-1 rounded-lg ${
          checks[key]
            ? 'bg-green-500/8 text-green-400'
            : 'bg-white/4 text-white/40'
        }`}>
          <span>{checks[key] ? '✅' : '❌'}</span>
          <span>{label}</span>
        </div>
      ))}
    </div>
  )
}

// ─── Invoice section ──────────────────────────────────────────────────────────

function InvoiceSection({
  taskId, invoice, payUsd, onRefresh,
}: { taskId: string; invoice: InvoiceInfo | null; payUsd: number; onRefresh: () => void }) {
  const [busy, setBusy] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [showReject, setShowReject] = useState(false)

  async function review(action: 'approve' | 'reject') {
    if (!invoice) return
    setBusy(true)
    await fetch(`/api/app/finanzas/${taskId}/invoice`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        invoice_id:       invoice.id,
        action,
        amount_ok:        invoice.amount_ok,
        rfc_ok:           invoice.rfc_ok,
        rejection_reason: action === 'reject' ? rejectReason : undefined,
      }),
    })
    setBusy(false)
    setShowReject(false)
    onRefresh()
  }

  if (!invoice) {
    return (
      <div className="mt-3 rounded-xl border border-white/8 bg-white/2 p-3 text-center">
        <p className="text-white/30 text-xs">Factura no enviada</p>
        <p className="text-white/20 text-[11px] mt-0.5">El dev debe enviarla desde su portal</p>
      </div>
    )
  }

  const statusColor = invoice.status === 'approved'
    ? 'border-green-500/20 bg-green-500/5'
    : invoice.status === 'rejected'
    ? 'border-red-500/20 bg-red-500/5'
    : 'border-amber-500/20 bg-amber-500/5'

  const statusLabel = invoice.status === 'approved' ? '✅ Aprobada'
    : invoice.status === 'rejected' ? '❌ Rechazada' : '⏳ Pendiente'

  return (
    <div className={`mt-3 rounded-xl border p-3 ${statusColor}`}>
      <div className="flex items-center justify-between gap-2 mb-2">
        <p className="text-white/70 text-xs font-medium">Factura {invoice.invoice_folio ?? '—'}</p>
        <span className="text-xs font-bold">{statusLabel}</span>
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs text-white/50 mb-2">
        <span>Monto: {invoice.invoice_amount_usd ? fmtUSD(Number(invoice.invoice_amount_usd)) : '—'}</span>
        <span className={invoice.amount_ok === false ? 'text-red-400' : invoice.amount_ok ? 'text-green-400' : ''}>
          {invoice.amount_ok === true ? '✓ Monto ok' : invoice.amount_ok === false ? '✗ Monto difiere' : '? Sin verificar'}
        </span>
        <span>RFC: {invoice.rfc_issuer ?? '—'}</span>
        <span className={invoice.rfc_ok === false ? 'text-red-400' : invoice.rfc_ok ? 'text-green-400' : ''}>
          {invoice.rfc_ok === true ? '✓ RFC ok' : invoice.rfc_ok === false ? '✗ RFC difiere' : '? Sin verificar'}
        </span>
      </div>
      {invoice.invoice_url && (
        <a href={invoice.invoice_url} target="_blank" rel="noreferrer"
           className="text-[#6c63ff] text-xs hover:underline block mb-2">
          📎 Ver documento →
        </a>
      )}
      {invoice.status === 'pending' && (
        <div className="flex gap-2 mt-1">
          <button onClick={() => review('approve')} disabled={busy}
            className="flex-1 bg-green-500/15 hover:bg-green-500/25 text-green-400 text-xs font-medium py-1.5 rounded-lg transition-colors disabled:opacity-50">
            Aprobar
          </button>
          <button onClick={() => setShowReject(v => !v)} disabled={busy}
            className="flex-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-medium py-1.5 rounded-lg transition-colors">
            Rechazar
          </button>
        </div>
      )}
      {showReject && (
        <div className="mt-2 flex gap-2">
          <input
            value={rejectReason}
            onChange={e => setRejectReason(e.target.value)}
            placeholder="Motivo del rechazo..."
            className="flex-1 bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white placeholder:text-white/25 focus:outline-none focus:border-red-500/40"
          />
          <button onClick={() => review('reject')} disabled={!rejectReason.trim() || busy}
            className="bg-red-500/20 text-red-400 text-xs px-3 rounded-lg disabled:opacity-40">
            Confirmar
          </button>
        </div>
      )}
      {invoice.rejection_reason && (
        <p className="text-red-400/70 text-xs mt-1">Motivo: {invoice.rejection_reason}</p>
      )}
    </div>
  )
}

// ─── Payment Card ─────────────────────────────────────────────────────────────

function PaymentCard({ payment, onRefresh }: { payment: Payment; onRefresh: () => void }) {
  const [expanded,   setExpanded]   = useState(false)
  const [busy,       setBusy]       = useState(false)
  const [rejectNote, setRejectNote] = useState('')
  const [showReject, setShowReject] = useState(false)
  const [error,      setError]      = useState<string | null>(null)

  const isLocked  = payment.payment_locked
  const canApprove = !isLocked && payment.compliance.ok
  const client     = payment.project?.client

  async function approve() {
    setBusy(true); setError(null)
    const res = await fetch(`/api/app/finanzas/${payment.id}/approve`, { method: 'POST' })
    const json = await res.json()
    if (!res.ok) setError(json.missing?.join(', ') ?? json.error)
    else onRefresh()
    setBusy(false)
  }

  async function reject() {
    setBusy(true); setError(null)
    await fetch(`/api/app/finanzas/${payment.id}/reject`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: rejectNote }),
    })
    setBusy(false); setShowReject(false); onRefresh()
  }

  async function unlock() {
    setBusy(true)
    await fetch(`/api/app/finanzas/${payment.id}/unlock`, { method: 'POST' })
    setBusy(false); onRefresh()
  }

  const borderColor = isLocked
    ? 'border-red-500/30'
    : canApprove
    ? 'border-green-500/25'
    : 'border-amber-500/20'

  const headerBg = isLocked
    ? 'bg-red-500/8'
    : canApprove
    ? 'bg-green-500/5'
    : 'bg-amber-500/5'

  return (
    <div className={`rounded-2xl border ${borderColor} overflow-hidden`}>
      {/* Header */}
      <div className={`${headerBg} px-4 py-3`}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              {isLocked && <span className="text-xs font-bold text-red-400 bg-red-500/15 border border-red-500/30 px-2 py-0.5 rounded-full">🔒 BLOQUEADO</span>}
              {!isLocked && <ComplianceBadge c={payment.compliance} />}
              <span className="text-white/30 text-xs">{fmtDate(payment.client_authorized_at)}</span>
            </div>
            <h3 className="text-white font-semibold text-sm mt-1 truncate">{payment.title}</h3>
            <p className="text-white/40 text-xs">{payment.project?.name} · {client?.company_name}</p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-white font-black text-lg">{fmtUSD(Number(payment.pay_usd))}</p>
            <p className="text-white/30 text-xs">al dev</p>
          </div>
        </div>

        {/* Dev info */}
        {payment.dev && (
          <div className="mt-2 flex items-center gap-2 text-xs text-white/50">
            <span>👨‍💻 {payment.dev.name}</span>
            {payment.dev.telegram && <span className="text-[#6c63ff]">{payment.dev.telegram}</span>}
            <span>{payment.dev.email}</span>
          </div>
        )}

        {/* Lock reason */}
        {isLocked && payment.payment_lock_reason && (
          <div className="mt-2 text-red-400/80 text-xs bg-red-500/10 rounded-lg px-3 py-1.5">
            {payment.payment_lock_reason}
            {payment.payment_lock_at && <span className="text-red-400/50 ml-2">· {fmtDate(payment.payment_lock_at)}</span>}
          </div>
        )}
      </div>

      {/* Body */}
      <div className="px-4 py-3 space-y-3">
        {/* Fiscal profile summary */}
        <div>
          <div className="flex items-center justify-between">
            <p className="text-white/50 text-xs font-medium uppercase tracking-wide">Datos fiscales</p>
            <button onClick={() => setExpanded(v => !v)} className="text-[#6c63ff] text-xs hover:text-[#a5b4fc]">
              {expanded ? 'Ocultar ▲' : 'Ver checklist ▼'}
            </button>
          </div>
          {payment.fiscal ? (
            <div className="mt-1 grid grid-cols-2 gap-x-4 gap-y-0.5 text-xs">
              <FiscalField label="RFC"         value={payment.fiscal.rfc} />
              <FiscalField label="Razón social" value={payment.fiscal.razon_social} />
              <FiscalField label="CLABE"        value={payment.fiscal.clabe} />
              <FiscalField label="Banco"        value={payment.fiscal.banco} />
            </div>
          ) : (
            <p className="text-white/25 text-xs mt-1">Sin datos fiscales registrados</p>
          )}
          {expanded && <ComplianceChecklist compliance={payment.compliance} />}
        </div>

        {/* Invoice */}
        <div>
          <p className="text-white/50 text-xs font-medium uppercase tracking-wide mb-1">Factura</p>
          <InvoiceSection
            taskId={payment.id}
            invoice={payment.invoice}
            payUsd={Number(payment.pay_usd)}
            onRefresh={onRefresh}
          />
        </div>

        {/* Audit log (collapsed) */}
        {payment.audit_log.length > 0 && expanded && (
          <div>
            <p className="text-white/50 text-xs font-medium uppercase tracking-wide mb-1">Bitácora</p>
            <div className="space-y-1">
              {payment.audit_log.slice(0, 5).map((entry) => (
                <div key={entry.id} className="flex items-center gap-2 text-xs text-white/40">
                  <span>{ACTION_LABELS[entry.action] ?? entry.action}</span>
                  <span className="text-white/20">·</span>
                  <span>{entry.actor}</span>
                  <span className="text-white/20 ml-auto">{fmtDate(entry.created_at)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2 text-red-400 text-xs">
            ⚠️ {error}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-1">
          {isLocked ? (
            <button onClick={unlock} disabled={busy}
              className="flex-1 bg-white/8 hover:bg-white/12 text-white/60 text-xs font-medium py-2 rounded-xl transition-colors disabled:opacity-50">
              🔓 Desbloquear
            </button>
          ) : (
            <>
              <button onClick={approve} disabled={!canApprove || busy}
                className={`flex-1 text-xs font-bold py-2.5 rounded-xl transition-all ${
                  canApprove
                    ? 'bg-green-500 hover:bg-green-400 text-white shadow-lg shadow-green-500/20'
                    : 'bg-white/5 text-white/20 cursor-not-allowed'
                } disabled:opacity-50`}>
                {busy ? '…' : canApprove ? '✅ Confirmar SPEI' : '🔒 Docs incompletos'}
              </button>
              <button onClick={() => setShowReject(v => !v)} disabled={busy}
                className="bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-medium px-4 py-2.5 rounded-xl transition-colors">
                Rechazar
              </button>
            </>
          )}
        </div>

        {showReject && (
          <div className="flex gap-2">
            <input value={rejectNote} onChange={e => setRejectNote(e.target.value)}
              placeholder="Motivo del rechazo..." autoFocus
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder:text-white/25 focus:outline-none focus:border-red-500/30"
            />
            <button onClick={reject} disabled={busy}
              className="bg-red-500/20 text-red-400 text-xs px-4 rounded-xl disabled:opacity-40">
              Confirmar
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function FiscalField({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex items-center gap-1 text-xs py-0.5">
      <span className="text-white/30 w-20 flex-shrink-0">{label}</span>
      <span className={value ? 'text-white/70 font-mono' : 'text-white/20 italic'}>
        {value ?? 'Sin registrar'}
      </span>
    </div>
  )
}

// ─── Main Panel ───────────────────────────────────────────────────────────────

export default function FinanzasPanel({
  payments,
  recent,
  stats,
}: {
  payments: Payment[]
  recent:   RecentPayment[]
  stats:    Stats
}) {
  const [data,     setData]     = useState(payments)
  const [loading,  setLoading]  = useState(false)

  async function refresh() {
    setLoading(true)
    const res  = await fetch('/api/app/finanzas')
    const json = await res.json()
    setData(json.pending ?? [])
    setLoading(false)
  }

  const locked  = data.filter(p => p.payment_locked)
  const pending = data.filter(p => !p.payment_locked)
  const ready   = pending.filter(p => p.compliance.ok)
  const incomplete = pending.filter(p => !p.compliance.ok)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">Operaciones Financieras</h1>
          <p className="text-white/40 text-sm mt-0.5">Panel de auditoría y aprobación de pagos</p>
        </div>
        <button onClick={refresh} disabled={loading}
          className="text-white/40 hover:text-white/70 text-xs border border-white/10 px-3 py-1.5 rounded-lg transition-colors">
          {loading ? '…' : '↻ Actualizar'}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Listos para pagar"  value={ready.length}              color="text-green-400" />
        <StatCard label="Docs incompletos"   value={incomplete.length}         color="text-amber-400" />
        <StatCard label="Bloqueados"         value={locked.length}             color="text-red-400"   />
        <StatCard label="Pagado este mes"    value={`$${stats.totalPaidMonth.toLocaleString('en-US', { maximumFractionDigits: 0 })}`} color="text-[#6c63ff]" />
      </div>

      {/* Bloqueados */}
      {locked.length > 0 && (
        <section>
          <SectionTitle color="text-red-400" icon="🔒" title="Bloqueados — Requieren revisión" count={locked.length} />
          <div className="space-y-4">
            {locked.map(p => <PaymentCard key={p.id} payment={p} onRefresh={refresh} />)}
          </div>
        </section>
      )}

      {/* Listos */}
      {ready.length > 0 && (
        <section>
          <SectionTitle color="text-green-400" icon="✅" title="Listos para pagar" count={ready.length} />
          <div className="space-y-4">
            {ready.map(p => <PaymentCard key={p.id} payment={p} onRefresh={refresh} />)}
          </div>
        </section>
      )}

      {/* Pendientes de documentación */}
      {incomplete.length > 0 && (
        <section>
          <SectionTitle color="text-amber-400" icon="⚠️" title="Pendientes de documentación" count={incomplete.length} />
          <div className="space-y-4">
            {incomplete.map(p => <PaymentCard key={p.id} payment={p} onRefresh={refresh} />)}
          </div>
        </section>
      )}

      {data.length === 0 && (
        <div className="rounded-2xl border border-white/8 bg-white/2 p-12 text-center">
          <p className="text-4xl mb-3">💸</p>
          <p className="text-white/40">No hay pagos pendientes.</p>
        </div>
      )}

      {/* Historial del mes */}
      {recent.length > 0 && (
        <section>
          <SectionTitle color="text-white/40" icon="📋" title="Pagados este mes" count={recent.length} />
          <div className="rounded-2xl border border-white/8 overflow-hidden">
            {recent.map((p, i) => (
              <div key={p.id}
                className={`flex items-center justify-between px-4 py-3 gap-4 ${i > 0 ? 'border-t border-white/5' : ''}`}>
                <div className="min-w-0 flex-1">
                  <p className="text-white/70 text-sm truncate">{p.title}</p>
                  <p className="text-white/30 text-xs">{p.dev?.name ?? '—'} · {(p.project as { client?: { company_name?: string } } | null)?.client?.company_name}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-green-400 font-bold text-sm">{fmtUSD(Number(p.pay_usd))}</p>
                  <p className="text-white/25 text-xs">{fmtDate(p.paid_at)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function StatCard({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
      <p className="text-white/40 text-xs mb-1">{label}</p>
      <p className={`font-black text-2xl ${color}`}>{value}</p>
    </div>
  )
}

function SectionTitle({ icon, title, count, color }: { icon: string; title: string; count: number; color: string }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <span>{icon}</span>
      <h2 className={`font-bold text-sm ${color}`}>{title}</h2>
      <span className="text-white/20 text-xs">({count})</span>
    </div>
  )
}
