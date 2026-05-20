'use client'

import ScoreGauge from './ScoreGauge'
import IssuesList from './IssuesList'
import RecommendedServices from './RecommendedServices'
import { AuditIssue, AuditScores, RecommendedService } from '@/types'

interface AuditResultsProps {
  domain: string
  reportId: string
  scores: AuditScores
  issues: AuditIssue[]
  recommended: RecommendedService[]
  ourTotal: number
  marketTotal: number
  pdfUrl: string | null
  telegramDeeplink?: string | null
}

const TELEGRAM_LINK = process.env.NEXT_PUBLIC_TELEGRAM_CONTACT ?? 'https://t.me/echoMetrics'

function ScoreVerdict({ scores }: { scores: AuditScores }) {
  const avg = Math.round(
    (scores.performance + scores.seo + scores.accessibility + scores.best_practices) / 4
  )
  if (avg >= 80) return { label: 'Bien posicionado', color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/30' }
  if (avg >= 60) return { label: 'Mejorable', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/30' }
  if (avg >= 40) return { label: 'Con problemas', color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/30' }
  return { label: 'Crítico — Google te penaliza', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30' }
}

export default function AuditResults({
  domain,
  reportId,
  scores,
  issues,
  recommended,
  ourTotal,
  marketTotal,
  pdfUrl,
  telegramDeeplink,
}: AuditResultsProps) {
  const criticalCount = issues.filter(i => i.severity === 'critical').length
  const warningCount  = issues.filter(i => i.severity === 'warning').length
  const verdict = ScoreVerdict({ scores })

  return (
    <div className="space-y-10">

      {/* ── Header ── */}
      <div className="text-center space-y-3">
        <p className="text-white/40 text-sm">Análisis SEO completo de</p>
        <p className="text-[#6c63ff] font-bold text-xl">{domain}</p>

        <div className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full border ${verdict.bg}`}>
          <span className={`text-sm font-bold ${verdict.color}`}>{verdict.label}</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          {criticalCount > 0 && (
            <span className="flex items-center gap-1.5 text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-full px-3 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              {criticalCount} problema{criticalCount > 1 ? 's' : ''} crítico{criticalCount > 1 ? 's' : ''}
            </span>
          )}
          {warningCount > 0 && (
            <span className="flex items-center gap-1.5 text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-full px-3 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              {warningCount} advertencia{warningCount > 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>

      {/* ── Scores ── */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
        <h3 className="text-white/60 text-xs font-bold uppercase tracking-widest mb-6 text-center">
          Puntuaciones Google (escala 0–100)
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 place-items-center">
          <ScoreGauge score={scores.performance}    label="Rendimiento" />
          <ScoreGauge score={scores.seo}            label="SEO" />
          <ScoreGauge score={scores.accessibility}  label="Accesibilidad" />
          <ScoreGauge score={scores.best_practices} label="Best Practices" />
        </div>
        <div className="mt-5 pt-5 border-t border-white/10">
          <div className="flex items-center justify-center gap-6 text-xs text-white/30">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-500" />0–49 Crítico</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500" />50–89 Mejorable</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-green-500" />90–100 Bueno</span>
          </div>
        </div>
      </div>

      {/* ── Issues ── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-bold text-lg">
            Problemas encontrados
          </h3>
          <span className="text-white/30 text-sm">{issues.length} total</span>
        </div>
        <IssuesList issues={issues} />
      </div>

      {/* ── Presupuesto con comparativa ── */}
      {recommended.length > 0 && (
        <div>
          <div className="mb-4">
            <h3 className="text-white font-bold text-lg">
              ¿Cuánto costaría arreglarlo?
            </h3>
            <p className="text-white/40 text-sm mt-1">
              Comparamos nuestros precios con los de una agencia digital en Estados Unidos.
            </p>
          </div>
          <RecommendedServices
            services={recommended}
            ourTotal={ourTotal}
            marketTotal={marketTotal}
          />
        </div>
      )}

      {/* ── CTAs ── */}
      <div className="space-y-3">
        <a
          href={TELEGRAM_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full rounded-xl bg-[#6c63ff] hover:bg-[#5b52e8] active:scale-[0.98] transition-all px-6 py-4 text-white font-bold text-base shadow-lg shadow-[#6c63ff]/20"
        >
          💬 Quiero que arreglen mi sitio — hablar ahora
        </a>

        {/* Telegram deeplink — guía al cliente hacia planes */}
        {telegramDeeplink && (
          <a
            href={telegramDeeplink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full rounded-xl border border-[#229ed9]/40 bg-[#229ed9]/10 hover:bg-[#229ed9]/20 active:scale-[0.98] transition-all px-6 py-3 text-[#7dd3fc] font-medium text-sm"
          >
            ✈️ Ver resumen y planes en Telegram
          </a>
        )}

        <div className="grid grid-cols-2 gap-3">
          {pdfUrl ? (
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white/70 text-sm font-medium hover:bg-white/10 hover:text-white transition-all"
            >
              📄 Descargar PDF
            </a>
          ) : (
            <button
              disabled
              className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white/30 text-sm cursor-not-allowed"
            >
              📄 PDF próximamente
            </button>
          )}
          <a
            href={`https://wa.me/${(process.env.NEXT_PUBLIC_WHATSAPP_CONTACT ?? '521234567890').replace(/\D/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-green-400 text-sm font-medium hover:bg-green-500/20 transition-all"
          >
            📱 WhatsApp
          </a>
        </div>
      </div>

      <p className="text-center text-white/20 text-xs pb-4">
        Reporte #{reportId.slice(0, 8).toUpperCase()} · Análisis con Google PageSpeed Insights en tiempo real
      </p>
    </div>
  )
}
