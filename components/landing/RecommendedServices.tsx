'use client'

import { RecommendedService } from '@/types'

const CATEGORY_ICONS: Record<string, string> = {
  web_dev:        '🌐',
  technical_seo:  '⚡',
  local_seo:      '📍',
  toast_pos:      '🍞',
  crm_erp:        '🔧',
}

interface Props {
  services: RecommendedService[]
  ourTotal: number
  marketTotal: number
}

export default function RecommendedServices({ services, ourTotal, marketTotal }: Props) {
  if (services.length === 0) return null

  const totalSavings = marketTotal - ourTotal
  const totalSavingsPct = Math.round((totalSavings / marketTotal) * 100)

  return (
    <div className="space-y-5">

      {/* Tabla comparativa de servicios */}
      <div className="rounded-2xl border border-white/10 overflow-hidden">
        {/* Header tabla */}
        <div className="grid grid-cols-12 gap-2 px-5 py-3 bg-white/5 border-b border-white/10">
          <div className="col-span-5 text-white/40 text-xs font-bold uppercase tracking-wider">Servicio</div>
          <div className="col-span-3 text-white/40 text-xs font-bold uppercase tracking-wider text-right">Agencia EE.UU.</div>
          <div className="col-span-2 text-[#6c63ff]/80 text-xs font-bold uppercase tracking-wider text-right">Nosotros</div>
          <div className="col-span-2 text-green-400/80 text-xs font-bold uppercase tracking-wider text-right">Ahorras</div>
        </div>

        {/* Filas de servicios */}
        {services.map(({ service, issues_fixed, market_price_usd, savings_pct }) => (
          <div
            key={service.slug}
            className="grid grid-cols-12 gap-2 px-5 py-4 border-b border-white/5 last:border-b-0 hover:bg-white/[0.02] transition-colors"
          >
            {/* Nombre + issues */}
            <div className="col-span-5">
              <div className="flex items-start gap-2">
                <span className="text-base mt-0.5">{CATEGORY_ICONS[service.category] ?? '🔧'}</span>
                <div>
                  <p className="text-white font-semibold text-sm leading-tight">{service.name_es}</p>
                  <div className="mt-1 space-y-0.5">
                    {issues_fixed.slice(0, 2).map((fix, i) => (
                      <p key={i} className="text-white/35 text-xs flex items-center gap-1">
                        <span className="text-[#6c63ff]">↳</span> {fix}
                      </p>
                    ))}
                    {issues_fixed.length > 2 && (
                      <p className="text-white/25 text-xs">+{issues_fixed.length - 2} más</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Precio mercado EE.UU. */}
            <div className="col-span-3 text-right self-center">
              <p className="text-white/35 text-sm line-through">
                ${market_price_usd.toLocaleString('en-US')}
              </p>
            </div>

            {/* Nuestro precio */}
            <div className="col-span-2 text-right self-center">
              <p className="text-[#6c63ff] font-bold text-sm">
                ${service.price_usd.toLocaleString('en-US')}
              </p>
            </div>

            {/* Ahorro */}
            <div className="col-span-2 text-right self-center">
              <span className="inline-flex items-center rounded-full bg-green-500/15 border border-green-500/25 px-2 py-0.5 text-green-400 text-xs font-bold">
                -{savings_pct}%
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Total comparativo */}
      <div className="rounded-2xl border border-[#6c63ff]/30 bg-gradient-to-br from-[#6c63ff]/15 to-[#8b7ff5]/5 p-6">
        <div className="grid grid-cols-3 gap-4 text-center mb-5">
          <div>
            <p className="text-white/40 text-xs mb-1">Agencia EE.UU. cobraría</p>
            <p className="text-white/50 text-2xl font-black line-through">
              ${marketTotal.toLocaleString('en-US')}
            </p>
            <p className="text-white/25 text-xs">USD</p>
          </div>
          <div className="border-x border-white/10 px-4">
            <p className="text-white/40 text-xs mb-1">Con Echo Metrics</p>
            <p className="text-white text-3xl font-black">
              ${ourTotal.toLocaleString('en-US')}
            </p>
            <p className="text-[#6c63ff] text-xs font-medium">USD</p>
          </div>
          <div>
            <p className="text-green-400/70 text-xs mb-1">Ahorras</p>
            <p className="text-green-400 text-2xl font-black">
              ${totalSavings.toLocaleString('en-US')}
            </p>
            <p className="text-green-400/60 text-xs font-bold">{totalSavingsPct}% menos</p>
          </div>
        </div>

        <p className="text-white/25 text-xs text-center border-t border-white/10 pt-4">
          Precios de mercado EE.UU. basados en datos de Clutch.co y UpCity (2025) ·
          Misma calidad, equipo especializado en restaurantes, precio justo.
        </p>
      </div>

      {/* ── Separador suscripción ── */}
      <div className="relative py-2">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-white/10" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-[#0d0d14] px-4 text-white/30 text-xs uppercase tracking-widest">
            O elige un socio mensual
          </span>
        </div>
      </div>

      {/* ── Planes mensuales: 3 niveles ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Starter */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-4 flex flex-col">
          <span className="text-xs font-black text-white/50 uppercase tracking-wider mb-2">Starter</span>
          <div className="mb-0.5">
            <span className="text-2xl font-black text-white">$850</span>
            <span className="text-white/40 text-xs">/mes</span>
          </div>
          <p className="text-white/35 text-xs mb-3">50 hrs/mes</p>
          <div className="space-y-1.5 flex-1 mb-3">
            {['Todos los arreglos detectados', 'SEO local continuo', 'Google Business', 'Reporte mensual', 'Soporte WhatsApp'].map(i => (
              <div key={i} className="flex items-start gap-1.5">
                <span className="text-white/35 text-xs flex-shrink-0 mt-0.5">✓</span>
                <p className="text-white/55 text-xs leading-snug">{i}</p>
              </div>
            ))}
          </div>
          <div className="pt-2 border-t border-white/8 flex items-center justify-between">
            <span className="text-white/20 text-xs line-through">~$3,200</span>
            <span className="text-green-400 text-xs font-bold bg-green-500/15 rounded-full px-2 py-0.5">-73%</span>
          </div>
        </div>

        {/* Premium */}
        <div className="rounded-2xl border border-[#6c63ff]/50 bg-[#6c63ff]/10 p-4 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-black text-[#6c63ff] uppercase tracking-wider">Premium</span>
            <span className="text-xs bg-[#6c63ff]/25 text-[#a89fff] rounded-full px-2 py-0.5 font-bold">Popular</span>
          </div>
          <div className="mb-0.5">
            <span className="text-2xl font-black text-white">$1,500</span>
            <span className="text-white/40 text-xs">/mes</span>
          </div>
          <p className="text-white/35 text-xs mb-3">90 hrs/mes</p>
          <div className="space-y-1.5 flex-1 mb-3">
            {['Todo del Starter', 'SEO off-page + link building', 'Google Ads básico incluido', '3 revisiones/mes', 'Soporte < 4 h', 'Reportes quincenales'].map(i => (
              <div key={i} className="flex items-start gap-1.5">
                <span className="text-[#6c63ff] text-xs flex-shrink-0 mt-0.5">✓</span>
                <p className="text-white/60 text-xs leading-snug">{i}</p>
              </div>
            ))}
          </div>
          <div className="pt-2 border-t border-white/8 flex items-center justify-between">
            <span className="text-white/20 text-xs line-through">~$5,200</span>
            <span className="text-green-400 text-xs font-bold bg-green-500/15 rounded-full px-2 py-0.5">-71%</span>
          </div>
        </div>

        {/* VIP */}
        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.05] p-4 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-black text-amber-400/80 uppercase tracking-wider">VIP</span>
            <span className="text-xs bg-amber-500/20 text-amber-400 rounded-full px-2 py-0.5 font-bold">Prioridad</span>
          </div>
          <div className="mb-0.5">
            <span className="text-2xl font-black text-white">$2,400</span>
            <span className="text-white/40 text-xs">/mes</span>
          </div>
          <p className="text-white/35 text-xs mb-3">140 hrs/mes · cola prioritaria</p>
          <div className="space-y-1.5 flex-1 mb-3">
            {['Todo del Premium', 'Cola de trabajo prioritaria', 'Gestor dedicado', 'Integración POS/reservas', 'Video call mensual', 'Reportes semanales'].map(i => (
              <div key={i} className="flex items-start gap-1.5">
                <span className="text-amber-400/70 text-xs flex-shrink-0 mt-0.5">✓</span>
                <p className="text-white/60 text-xs leading-snug">{i}</p>
              </div>
            ))}
          </div>
          <div className="pt-2 border-t border-white/8 flex items-center justify-between">
            <span className="text-white/20 text-xs line-through">~$8,000</span>
            <span className="text-green-400 text-xs font-bold bg-green-500/15 rounded-full px-2 py-0.5">-70%</span>
          </div>
        </div>
      </div>

      {/* ── Add-on redes sociales ── */}
      <div className="rounded-2xl border border-pink-500/25 bg-pink-500/[0.05] px-5 py-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-base">📱</span>
            <div>
              <p className="text-white font-semibold text-sm">Add-on Redes Sociales</p>
              <p className="text-white/35 text-xs">Se suma a cualquier plan · Instagram + Facebook · 3 posts/semana</p>
            </div>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-pink-400 font-black text-lg">+$450<span className="text-xs font-normal text-white/30">/mes</span></p>
            <p className="text-white/20 text-xs line-through">~$1,800 EE.UU.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
