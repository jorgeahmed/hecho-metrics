'use client'

import { AuditIssue } from '@/types'

const SEVERITY_CONFIG = {
  critical: {
    label: 'Crítico',
    bg: 'bg-red-500/10',
    border: 'border-red-500/30',
    dot: 'bg-red-500',
    text: 'text-red-400',
    icon: '✕',
  },
  warning: {
    label: 'Advertencia',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    dot: 'bg-amber-500',
    text: 'text-amber-400',
    icon: '⚠',
  },
  info: {
    label: 'Info',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    dot: 'bg-blue-500',
    text: 'text-blue-400',
    icon: 'i',
  },
}

interface IssuesListProps {
  issues: AuditIssue[]
}

export default function IssuesList({ issues }: IssuesListProps) {
  const bySeverity = {
    critical: issues.filter(i => i.severity === 'critical'),
    warning:  issues.filter(i => i.severity === 'warning'),
    info:     issues.filter(i => i.severity === 'info'),
  }

  if (issues.length === 0) {
    return (
      <div className="rounded-2xl border border-green-500/30 bg-green-500/10 p-6 text-center">
        <div className="text-4xl mb-3">🎉</div>
        <p className="text-green-400 font-bold">¡Sin problemas críticos detectados!</p>
        <p className="text-white/50 text-sm mt-1">Tu sitio tiene una base sólida.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {(['critical', 'warning', 'info'] as const).map(severity => {
        const list = bySeverity[severity]
        if (list.length === 0) return null
        const cfg = SEVERITY_CONFIG[severity]

        return (
          <div key={severity}>
            <div className="flex items-center gap-2 mb-3">
              <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
              <span className={`text-sm font-bold uppercase tracking-wider ${cfg.text}`}>
                {cfg.label} ({list.length})
              </span>
            </div>
            <div className="space-y-2">
              {list.map((issue, i) => (
                <div
                  key={i}
                  className={`rounded-xl border ${cfg.bg} ${cfg.border} p-4`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-semibold text-sm">{issue.title}</p>
                      <p className="text-white/50 text-xs mt-1 leading-relaxed">
                        {issue.description}
                      </p>
                    </div>
                    {issue.fix_price_usd && (
                      <div className="shrink-0 text-right">
                        <p className="text-xs text-white/40">Solución desde</p>
                        <p className={`font-bold text-sm ${cfg.text}`}>
                          ${issue.fix_price_usd.toLocaleString('en-US')} USD
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
