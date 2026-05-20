'use client'

const TELEGRAM_LINK = process.env.NEXT_PUBLIC_TELEGRAM_CONTACT ?? 'https://t.me/echoMetrics'

const LOSSES = [
  { icon: '🔍', stat: '70%', text: 'de los clientes busca en Google antes de visitar un restaurante' },
  { icon: '📍', stat: '88%', text: 'de búsquedas locales en móvil generan visita en las próximas 24 h' },
  { icon: '💸', stat: '3×', text: 'más ventas tienen negocios con presencia web vs sin ella' },
]

const DEPENDENCIES = [
  { icon: '🌐', label: 'Dominio web', cost: '~$15/año',       req: true,
    note: 'La dirección de tu negocio en internet. Si ya tienes uno ✓ — si no, lo registramos por ti. Tú lo pagas directo al proveedor.' },
  { icon: '🖥️', label: 'Hosting web', cost: '~$10–20/mes',   req: true,
    note: 'El servidor donde vive tu sitio 24/7. Tú lo contratas y pagas directamente (SiteGround, Hostinger). Nosotros configuramos todo.' },
  { icon: '🔒', label: 'SSL (candado https)', cost: 'Incluido', req: true,
    note: 'Seguridad del sitio. Incluido en la mayoría de planes de hosting modernos sin costo extra.' },
  { icon: '📧', label: 'Correo institucional', cost: '~$6/cuenta/mes', req: false,
    note: 'Ej: ventas@tunegocio.com — Google Workspace. Proyecta profesionalismo. Tú lo pagas directo a Google. Nosotros configuramos el acceso.' },
  { icon: '📸', label: 'Fotos del negocio', cost: 'Tú las provees', req: true,
    note: 'Mínimo 10 fotos de buena calidad de tu local o producto. Las provees tú o te orientamos.' },
  { icon: '📋', label: 'Menú / información', cost: 'Tú lo provees', req: true,
    note: 'Menú, servicios, horarios y texto de tu negocio. Cualquier formato: PDF, Word, imagen o WhatsApp.' },
  { icon: '🎨', label: 'Logo o identidad visual', cost: 'Opcional', req: false,
    note: 'Si no tienes logo, lo creamos desde cero — incluido en planes Premium y VIP.' },
]

const TIMELINE = [
  {
    phase: 'Semana 1',
    icon: '🚀',
    title: 'Kick-off y configuración',
    desc: 'Reunión inicial, recopilamos materiales (fotos, menú, logo). Configuramos dominio, hosting y entorno de desarrollo.',
    color: 'purple',
  },
  {
    phase: 'Semanas 2–3',
    icon: '🎨',
    title: 'Diseño y desarrollo',
    desc: 'Diseñamos, programamos y construimos tu sitio completo con SEO desde cero. Tú ves el avance en tiempo real.',
    color: 'purple',
  },
  {
    phase: 'Semana 4',
    icon: '✅',
    title: 'Revisiones y lanzamiento',
    desc: 'Presentamos el sitio, aplicamos tus ajustes y publicamos. Tu web ya está en vivo y visible para todo el mundo.',
    color: 'purple',
  },
  {
    phase: 'Mes 2',
    icon: '📍',
    title: 'Google Business + SEO activo',
    desc: 'Verificamos tu perfil de Google, configuramos Schema Markup y SEO local. Google comienza a indexarte.',
    color: 'green',
  },
  {
    phase: 'Mes 3–6',
    icon: '📈',
    title: 'Primeros resultados visibles',
    desc: 'Posicionamiento creciente en búsquedas locales. +40% visibilidad en Google Maps. Tráfico orgánico estable.',
    color: 'green',
  },
]

const PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    price: 850,
    hours: 50,
    badge: null as string | null,
    highlight: false,
    badgeStyle: '',
    includes: [
      'Landing page profesional (1 página)',
      'SEO on-page básico',
      'Google Business Profile',
      'Schema Markup',
      '1 ronda de revisiones/mes',
      'Soporte por WhatsApp',
    ],
    marketPrice: 3200,
    savingsPct: 73,
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 1500,
    hours: 90,
    badge: 'Más popular',
    highlight: true,
    badgeStyle: 'bg-[#6c63ff]/25 text-[#a89fff]',
    includes: [
      'Sitio completo (menú, galería, reservas)',
      'SEO on + off-page',
      'Google Business optimizado',
      'Google Ads básico incluido',
      '3 rondas de revisiones/mes',
      'Soporte prioritario — respuesta < 4 h',
    ],
    marketPrice: 5200,
    savingsPct: 71,
  },
  {
    id: 'vip',
    name: 'VIP',
    price: 2400,
    hours: 140,
    badge: 'Prioridad',
    highlight: false,
    badgeStyle: 'bg-amber-500/20 text-amber-400',
    includes: [
      'Todo del Premium',
      'Cola de trabajo prioritaria',
      'Gestor de cuenta dedicado',
      'Integración POS/sistema de reservas',
      'Video call estratégica mensual',
      'Reportes semanales detallados',
    ],
    marketPrice: 8000,
    savingsPct: 70,
  },
]

const SOCIAL_ITEMS = [
  '3 posts/semana en Instagram + Facebook',
  'Diseño con identidad de marca',
  'Story semanal',
  'Gestión de comentarios',
  'Reporte mensual de métricas',
]

interface Props {
  domain: string
  shopifyMaintenance?: boolean
}

export default function NoWebsiteResult({ domain, shopifyMaintenance = false }: Props) {
  const whatsapp = `https://wa.me/${(process.env.NEXT_PUBLIC_WHATSAPP_CONTACT ?? '521234567890').replace(/\D/g, '')}`

  return (
    <div className="space-y-8">

      {/* ── Header ── */}
      <div className="text-center space-y-3">
        <p className="text-white/40 text-sm">Análisis de</p>
        <p className="text-[#6c63ff] font-bold text-xl break-all">{domain}</p>

        {shopifyMaintenance ? (
          <>
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-green-500/30 bg-green-500/10">
              <span className="text-base">🛍️</span>
              <span className="text-green-400 text-sm font-bold">Tienda Shopify — no publicada al público</span>
            </div>
            <p className="text-white/40 text-sm max-w-sm mx-auto leading-relaxed">
              Tu dominio tiene una tienda Shopify en modo <strong className="text-white/60">"Opening Soon"</strong>.
              Está en construcción y tus clientes no pueden verla — Google tampoco la indexa.
            </p>
          </>
        ) : (
          <>
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-amber-500/30 bg-amber-500/10">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse flex-shrink-0" />
              <span className="text-amber-400 text-sm font-bold">Sin página web activa</span>
            </div>
            <p className="text-white/40 text-sm max-w-sm mx-auto leading-relaxed">
              Tu dominio existe, pero no tiene sitio web publicado.
              Google no puede encontrarte — ni tus clientes tampoco.
            </p>
          </>
        )}
      </div>

      {/* ── Banner específico Shopify ── */}
      {shopifyMaintenance && (
        <div className="rounded-2xl border border-green-500/20 bg-green-500/[0.05] p-5">
          <h3 className="text-white text-sm font-bold mb-3 flex items-center gap-2">
            <span className="text-green-400">ℹ</span> ¿Qué significa "Opening Soon"?
          </h3>
          <div className="space-y-2 text-sm text-white/60 leading-relaxed">
            <p>Shopify tiene un modo de "lanzamiento próximo" donde la tienda existe pero está bloqueada con contraseña. Tus clientes ven una pantalla de espera — no tu negocio real.</p>
            <p>Para que la tienda sea visible, necesitas <strong className="text-white/80">publicarla desde el panel de Shopify</strong>. Si ya la tienes lista, es un clic. Si todavía está en construcción, podemos ayudarte a terminarla y optimizarla para SEO.</p>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <p className="text-white font-semibold mb-1">Opción A — Shopify activo</p>
              <p className="text-white/40">Publicamos tu tienda Shopify y la optimizamos para SEO local, velocidad y Google Business.</p>
            </div>
            <div className="rounded-xl border border-[#6c63ff]/30 bg-[#6c63ff]/5 p-3">
              <p className="text-[#6c63ff] font-semibold mb-1">Opción B — Sitio personalizado</p>
              <p className="text-white/40">Construimos un sitio web propio sin los límites de Shopify. Más rápido, mejor SEO, tuyo para siempre.</p>
            </div>
          </div>
        </div>
      )}

      {/* ── Lo que pierdes ── */}
      <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.05] p-5">
        <h3 className="text-white text-sm font-bold mb-4 flex items-center gap-2">
          <span className="text-red-400">⚠</span> Lo que pierdes cada día sin web
        </h3>
        <div className="space-y-3">
          {LOSSES.map(({ icon, stat, text }) => (
            <div key={stat} className="flex items-start gap-3">
              <span className="text-lg flex-shrink-0 mt-0.5">{icon}</span>
              <p className="text-white/60 text-sm leading-relaxed">
                <span className="text-white font-bold">{stat}</span> {text}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Dependencias / Lo que necesitas ── */}
      <div>
        <h3 className="text-white text-sm font-bold mb-1">Lo que necesitas para comenzar</h3>
        <p className="text-white/35 text-xs mb-3">Sin sorpresas — esta es la lista completa.</p>
        <div className="space-y-2">
          {DEPENDENCIES.map(({ icon, label, note, req, cost }) => (
            <div key={label} className="flex items-start gap-3 rounded-xl border border-white/8 bg-white/[0.025] px-4 py-3">
              <span className="text-base flex-shrink-0 mt-0.5">{icon}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <p className="text-white text-sm font-medium">{label}</p>
                    {!req && (
                      <span className="text-white/30 text-xs border border-white/15 rounded-full px-1.5 py-0.5">opcional</span>
                    )}
                  </div>
                  {cost && (
                    <span className={`text-xs font-bold flex-shrink-0 ${
                      cost === 'Incluido' ? 'text-green-400' :
                      cost.startsWith('Tú') ? 'text-white/40' :
                      'text-amber-400'
                    }`}>{cost}</span>
                  )}
                </div>
                <p className="text-white/40 text-xs leading-relaxed mt-0.5">{note}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Timeline ── */}
      <div>
        <h3 className="text-white text-sm font-bold mb-1">¿Cuándo empiezas a ver resultados?</h3>
        <p className="text-white/35 text-xs mb-4">De cero a posicionado en 3–6 meses.</p>
        <div className="relative pl-1">
          <div className="absolute left-[21px] top-5 bottom-5 w-px bg-white/8" />
          <div className="space-y-4">
            {TIMELINE.map(({ phase, icon, title, desc, color }) => (
              <div key={phase} className="flex items-start gap-3 relative">
                <div className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center text-base z-10 ${
                  color === 'green'
                    ? 'bg-green-500/15 border border-green-500/25'
                    : 'bg-[#6c63ff]/20 border border-[#6c63ff]/25'
                }`}>
                  {icon}
                </div>
                <div className="pt-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mb-0.5">
                    <span className={`text-xs font-bold ${color === 'green' ? 'text-green-400' : 'text-[#6c63ff]'}`}>
                      {phase}
                    </span>
                    <span className="text-white text-sm font-semibold">{title}</span>
                  </div>
                  <p className="text-white/40 text-xs leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Divider paquetes ── */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-white/10" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-[#0d0d14] px-4 text-white/30 text-sm font-medium">Elige tu plan</span>
        </div>
      </div>

      {/* ── Paquetes ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {PLANS.map(plan => (
          <div
            key={plan.id}
            className={`rounded-2xl border p-4 flex flex-col ${
              plan.highlight
                ? 'border-[#6c63ff]/50 bg-[#6c63ff]/10'
                : 'border-white/10 bg-white/[0.025]'
            }`}
          >
            {/* Plan header */}
            <div className="flex items-center justify-between mb-3">
              <span className={`text-xs font-black uppercase tracking-wider ${plan.highlight ? 'text-[#6c63ff]' : 'text-white/50'}`}>
                {plan.name}
              </span>
              {plan.badge && (
                <span className={`text-xs rounded-full px-2 py-0.5 font-bold ${plan.badgeStyle}`}>
                  {plan.badge}
                </span>
              )}
            </div>

            {/* Price */}
            <div className="mb-0.5">
              <span className="text-2xl font-black text-white">${plan.price.toLocaleString('en-US')}</span>
              <span className="text-white/40 text-xs">/mes</span>
            </div>
            <p className="text-white/35 text-xs mb-3">{plan.hours} hrs/mes incluidas</p>

            {/* Includes */}
            <div className="space-y-1.5 flex-1 mb-4">
              {plan.includes.map(item => (
                <div key={item} className="flex items-start gap-1.5">
                  <span className={`text-xs flex-shrink-0 mt-0.5 ${plan.highlight ? 'text-[#6c63ff]' : 'text-white/35'}`}>✓</span>
                  <p className="text-white/60 text-xs leading-snug">{item}</p>
                </div>
              ))}
            </div>

            {/* Comparison footer */}
            <div className="pt-3 border-t border-white/8 flex items-center justify-between">
              <span className="text-white/20 text-xs">EE.UU.: <span className="line-through">${plan.marketPrice.toLocaleString('en-US')}</span></span>
              <span className="text-green-400 text-xs font-bold bg-green-500/15 rounded-full px-2 py-0.5">
                -{plan.savingsPct}%
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* ── Add-on redes sociales ── */}
      <div className="rounded-2xl border border-pink-500/25 bg-pink-500/[0.05] p-5">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-base">📱</span>
              <p className="text-white font-bold text-sm">Add-on Redes Sociales</p>
            </div>
            <p className="text-white/40 text-xs">Se suma a cualquier plan mensual</p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-pink-400 font-black text-xl">+$450<span className="text-xs font-normal text-white/30">/mes</span></p>
            <p className="text-white/25 text-xs line-through">~$1,800 EE.UU.</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {SOCIAL_ITEMS.map(item => (
            <div key={item} className="flex items-start gap-1.5">
              <span className="text-pink-400 text-xs flex-shrink-0 mt-0.5">✓</span>
              <p className="text-white/55 text-xs leading-snug">{item}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── CTAs ── */}
      <div className="space-y-3">
        <a
          href={TELEGRAM_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full rounded-xl bg-[#6c63ff] hover:bg-[#5b52e8] active:scale-[0.98] transition-all px-6 py-4 text-white font-bold text-base shadow-lg shadow-[#6c63ff]/20"
        >
          💬 Quiero mi página web — hablar ahora
        </a>
        <div className="grid grid-cols-2 gap-3">
          <a
            href={`/api/proposal/pdf?domain=${encodeURIComponent(domain)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white/70 text-sm font-medium hover:bg-white/10 hover:text-white transition-all"
          >
            📄 Descargar propuesta PDF
          </a>
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-green-400 text-sm font-medium hover:bg-green-500/20 transition-all"
          >
            📱 WhatsApp
          </a>
        </div>
      </div>

      <p className="text-center text-white/20 text-xs pb-2">
        Sin contratos a largo plazo · Primer mes con garantía de satisfacción
      </p>
    </div>
  )
}
