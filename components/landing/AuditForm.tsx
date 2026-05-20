'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import AuditLoader from './AuditLoader'
import AuditResults from './AuditResults'
import NoWebsiteResult from './NoWebsiteResult'
import RateLimitedResult from './RateLimitedResult'
import { AuditIssue, AuditScores, RecommendedService } from '@/types'

const schema = z.object({
  domain: z
    .string()
    .min(3, 'Ingresa un dominio válido')
    .transform(v => v.replace(/^https?:\/\//, '').replace(/\/$/, '').toLowerCase()),
  name:  z.string().min(2, 'Ingresa tu nombre'),
  email: z.string().email('Correo inválido'),
  phone: z.string().optional(),
})

type FormData = z.infer<typeof schema>

type State =
  | { status: 'idle' }
  | { status: 'loading'; domain: string }
  | { status: 'no_website'; domain: string; shopifyMaintenance: boolean }
  | { status: 'rate_limited'; domain: string }
  | { status: 'success'; data: {
      domain: string
      report_id: string
      scores: AuditScores
      issues: AuditIssue[]
      recommended: RecommendedService[]
      total_fix_price: number
      market_total: number
      pdf_url: string | null
      telegram_deeplink: string | null
    }
  }
  | { status: 'error'; message: string }

export default function AuditForm() {
  const [state, setState] = useState<State>({ status: 'idle' })

  const { register, handleSubmit, formState: { errors }, getValues } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  async function onSubmit(data: FormData) {
    setState({ status: 'loading', domain: data.domain })

    try {
      const res = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const json = await res.json()

      if (json.no_website) {
        setState({ status: 'no_website', domain: data.domain, shopifyMaintenance: !!json.shopify_maintenance })
        return
      }

      if (json.rate_limited) {
        setState({ status: 'rate_limited', domain: data.domain })
        return
      }

      if (!res.ok) throw new Error(json.error ?? 'Error desconocido')

      setState({
        status: 'success',
        data: {
          domain:             data.domain,
          report_id:          json.report_id,
          scores:             json.scores,
          issues:             json.issues,
          recommended:        json.recommended,
          total_fix_price:    json.total_fix_price,
          market_total:       json.market_total ?? 0,
          pdf_url:            json.pdf_url,
          telegram_deeplink:  json.telegram_deeplink ?? null,
        },
      })
    } catch (err) {
      setState({
        status: 'error',
        message: err instanceof Error ? err.message : 'Error al analizar el sitio. Intenta de nuevo.',
      })
    }
  }

  if (state.status === 'loading') {
    return <AuditLoader domain={state.domain} />
  }

  if (state.status === 'no_website') {
    return <NoWebsiteResult domain={state.domain} shopifyMaintenance={state.shopifyMaintenance} />
  }

  if (state.status === 'rate_limited') {
    return <RateLimitedResult domain={state.domain} />
  }

  if (state.status === 'success') {
    return (
      <AuditResults
        domain={state.data.domain}
        reportId={state.data.report_id}
        scores={state.data.scores}
        issues={state.data.issues}
        recommended={state.data.recommended}
        ourTotal={state.data.total_fix_price}
        marketTotal={state.data.market_total}
        pdfUrl={state.data.pdf_url}
        telegramDeeplink={state.data.telegram_deeplink}
      />
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Domain */}
      <div>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 text-sm select-none">
            🌐
          </span>
          <input
            {...register('domain')}
            placeholder="turestaurante.com"
            autoComplete="url"
            className="w-full rounded-xl border border-white/10 bg-white/5 pl-10 pr-4 py-4 text-white placeholder:text-white/25 focus:outline-none focus:border-[#6c63ff]/60 focus:bg-[#6c63ff]/5 transition-all text-sm"
          />
        </div>
        {errors.domain && (
          <p className="mt-1 text-red-400 text-xs">{errors.domain.message}</p>
        )}
      </div>

      {/* Name + Email */}
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <input
            {...register('name')}
            placeholder="Tu nombre"
            autoComplete="name"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-4 text-white placeholder:text-white/25 focus:outline-none focus:border-[#6c63ff]/60 focus:bg-[#6c63ff]/5 transition-all text-sm"
          />
          {errors.name && (
            <p className="mt-1 text-red-400 text-xs">{errors.name.message}</p>
          )}
        </div>
        <div>
          <input
            {...register('email')}
            type="email"
            placeholder="tu@email.com"
            autoComplete="email"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-4 text-white placeholder:text-white/25 focus:outline-none focus:border-[#6c63ff]/60 focus:bg-[#6c63ff]/5 transition-all text-sm"
          />
          {errors.email && (
            <p className="mt-1 text-red-400 text-xs">{errors.email.message}</p>
          )}
        </div>
      </div>

      {/* Phone optional */}
      <input
        {...register('phone')}
        type="tel"
        placeholder="Teléfono (opcional)"
        autoComplete="tel"
        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-white/25 focus:outline-none focus:border-[#6c63ff]/60 transition-all text-sm"
      />

      {state.status === 'error' && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-400 text-sm">
          {state.message}
        </div>
      )}

      <button
        type="submit"
        className="w-full rounded-xl bg-[#6c63ff] hover:bg-[#5b52e8] active:scale-[0.98] transition-all py-4 text-white font-bold text-base shadow-lg shadow-[#6c63ff]/20"
      >
        Analizar mi sitio gratis →
      </button>

      <p className="text-center text-white/25 text-xs">
        Sin spam · Sin compromisos · Resultados en segundos
      </p>
    </form>
  )
}
