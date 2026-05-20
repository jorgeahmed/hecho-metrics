'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import HorizontalScroll from '@/components/ui/HorizontalScroll'
import AnimateIn, { StaggerContainer, StaggerItem } from '@/components/ui/AnimateIn'

// ─── Slide layout helper ──────────────────────────────────────────────────────

function Slide({
  step, stepOf, title, desc, visual, accent = '#6c63ff',
}: {
  step:   number
  stepOf: number
  title:  string
  desc:   string
  visual: React.ReactNode
  accent?: string
}) {
  return (
    <div className="w-full h-full flex flex-col lg:flex-row items-center justify-center px-8 lg:px-20 gap-10 lg:gap-16 max-w-6xl mx-auto">
      {/* Left: texto */}
      <div className="flex-1 max-w-md">
        <p className="text-xs font-bold uppercase tracking-[0.2em] mb-3" style={{ color: accent }}>
          Paso {step} de {stepOf}
        </p>
        <h3 className="text-[clamp(32px,5vw,56px)] font-black text-white leading-[1.05] tracking-tight mb-5">
          {title}
        </h3>
        <p className="text-white/50 text-lg leading-relaxed">{desc}</p>
      </div>

      {/* Right: mockup */}
      <div className="flex-1 max-w-sm lg:max-w-md w-full">{visual}</div>
    </div>
  )
}

// ─── Mockup: Audit Report ────────────────────────────────────────────────────

function MockAuditReport() {
  const scores = [
    { label: 'Perf',   val: 38,  after: 92, color: 'text-blue-400',   bg: 'bg-blue-400' },
    { label: 'SEO',    val: 55,  after: 89, color: 'text-green-400',  bg: 'bg-green-400' },
    { label: 'Acc',    val: 70,  after: 88, color: 'text-amber-400',  bg: 'bg-amber-400' },
    { label: 'BP',     val: 65,  after: 95, color: 'text-purple-400', bg: 'bg-purple-400' },
  ]
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.05] backdrop-blur p-6 shadow-2xl shadow-black/40">
      {/* Browser bar */}
      <div className="flex items-center gap-2 mb-5">
        <div className="w-3 h-3 rounded-full bg-red-500/60" />
        <div className="w-3 h-3 rounded-full bg-amber-500/60" />
        <div className="w-3 h-3 rounded-full bg-green-500/60" />
        <div className="flex-1 h-6 bg-white/5 rounded-lg ml-2 flex items-center px-3">
          <span className="text-white/20 text-xs">turestaurante.com</span>
        </div>
      </div>

      {/* Scores */}
      <div className="grid grid-cols-4 gap-2 mb-5">
        {scores.map(s => (
          <div key={s.label} className="rounded-2xl bg-white/5 p-3 text-center">
            <p className="text-white/30 text-[10px] mb-1">{s.label}</p>
            <p className={`text-2xl font-black ${s.color}`}>{s.val}</p>
            <div className="w-full h-1 bg-white/10 rounded-full mt-2 overflow-hidden">
              <motion.div className={`h-full rounded-full ${s.bg}`}
                initial={{ width: 0 }}
                whileInView={{ width: `${s.val}%` }}
                transition={{ duration: 1, delay: 0.1 }}
                viewport={{ once: false }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Issues */}
      <div className="space-y-2">
        <p className="text-white/30 text-xs uppercase tracking-wide mb-2">Problemas detectados</p>
        {['Sin meta description', 'Imágenes sin optimizar', 'Sin HTTPS'].map((issue, i) => (
          <div key={issue} className="flex items-center gap-2 text-xs">
            <span className="w-4 h-4 rounded-full bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400 flex-shrink-0">!</span>
            <span className="text-white/50">{issue}</span>
          </div>
        ))}
      </div>

      {/* Price */}
      <div className="mt-4 rounded-2xl bg-[#6c63ff]/10 border border-[#6c63ff]/20 p-4 flex items-center justify-between">
        <div>
          <p className="text-white/40 text-xs">Solución completa</p>
          <p className="text-white font-black text-xl">$315 USD</p>
        </div>
        <div className="bg-[#6c63ff] text-white text-xs font-bold px-4 py-2 rounded-xl">
          Contratar →
        </div>
      </div>
    </div>
  )
}

// ─── Mockup: Payment / Stripe ────────────────────────────────────────────────

function MockPayment() {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.05] backdrop-blur p-6 shadow-2xl shadow-black/40">
      <p className="text-white/40 text-xs mb-4 text-center">Pago seguro — Echo Metrics</p>

      {/* Services */}
      <div className="space-y-2 mb-5">
        {[
          { name: 'Corrección On-Page', price: '$315' },
          { name: 'Google Business Setup', price: '$450' },
        ].map(s => (
          <div key={s.name} className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-full border-2 border-[#6c63ff] flex-shrink-0" />
              <span className="text-white/70 text-sm">{s.name}</span>
            </div>
            <span className="text-white font-bold text-sm">{s.price}</span>
          </div>
        ))}
      </div>

      <div className="border-t border-white/8 pt-3 mb-5 flex justify-between">
        <span className="text-white/40 text-sm">Total</span>
        <span className="text-white font-black text-lg">$765 USD</span>
      </div>

      {/* Card mockup */}
      <div className="rounded-2xl bg-gradient-to-br from-[#6c63ff] to-[#4a43e0] p-4 mb-4 shadow-lg">
        <div className="flex justify-between items-start mb-6">
          <div className="w-10 h-7 bg-white/20 rounded-md" />
          <span className="text-white/60 text-xs">VISA</span>
        </div>
        <p className="text-white/70 text-sm tracking-[0.2em]">•••• •••• •••• 4242</p>
      </div>

      <motion.div
        className="w-full bg-[#6c63ff] text-white font-bold py-3 rounded-2xl text-center text-sm flex items-center justify-center gap-2"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <span>🔒</span> Pagar y activar proyecto
      </motion.div>
    </div>
  )
}

// ─── Mockup: Client Portal ────────────────────────────────────────────────────

function MockPortal() {
  return (
    <div className="space-y-3">
      {/* Telegram notification */}
      <motion.div
        className="rounded-2xl border border-[#6c63ff]/30 bg-[#6c63ff]/10 p-4"
        initial={{ opacity: 0, y: -10 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        viewport={{ once: false }}
      >
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xl">📱</span>
          <p className="text-[#a5b4fc] text-xs font-bold">@EchoMx_Bot · Telegram</p>
        </div>
        <p className="text-white/60 text-sm">📋 <b>Entregable listo</b> — Corrección On-Page<br />
        <span className="text-white/40 text-xs">Revisa y aprueba en tu portal →</span></p>
      </motion.div>

      {/* Portal */}
      <div className="rounded-3xl border border-white/10 bg-white/[0.05] p-5">
        <p className="text-white/30 text-xs mb-3 uppercase tracking-wide">Mi proyecto</p>
        {[
          { task: 'Corrección meta description', done: true },
          { task: 'Optimización de imágenes', done: true },
          { task: 'Google Business Profile', done: false, active: true },
        ].map(t => (
          <div key={t.task} className={`flex items-center gap-3 py-2.5 border-b border-white/5 last:border-0`}>
            <div className={`w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center ${
              t.done ? 'bg-green-500/20 border border-green-500/40' : t.active ? 'bg-[#6c63ff]/20 border-2 border-[#6c63ff]/60 animate-pulse' : 'bg-white/5 border border-white/10'
            }`}>
              {t.done && <span className="text-green-400 text-xs">✓</span>}
            </div>
            <span className={`text-sm ${t.done ? 'text-white/40 line-through' : t.active ? 'text-white' : 'text-white/30'}`}>
              {t.task}
            </span>
            {t.active && (
              <span className="ml-auto text-xs text-[#6c63ff] font-bold bg-[#6c63ff]/10 px-2 py-0.5 rounded-full">En progreso</span>
            )}
          </div>
        ))}

        <motion.button
          className="w-full mt-3 bg-green-500/15 border border-green-500/30 text-green-400 text-sm font-bold py-2.5 rounded-xl"
          whileHover={{ scale: 1.02 }}
        >
          ✓ Aprobar entregable
        </motion.button>
      </div>
    </div>
  )
}

// ─── Mockup: Dev Registration ─────────────────────────────────────────────────

function MockDevReg() {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.05] p-6 shadow-2xl shadow-black/40">
      <p className="text-white/40 text-xs uppercase tracking-wide mb-4">Solicitud de registro</p>
      <div className="space-y-3 mb-5">
        {[
          { label: 'Nombre completo', val: 'María García' },
          { label: 'Email', val: 'maria@dev.com' },
          { label: 'GitHub', val: 'github.com/mariadev' },
        ].map(f => (
          <div key={f.label} className="rounded-xl bg-white/5 border border-white/8 px-3 py-2">
            <p className="text-white/30 text-[10px]">{f.label}</p>
            <p className="text-white/70 text-sm">{f.val}</p>
          </div>
        ))}
        <div className="rounded-xl bg-white/5 border border-white/8 px-3 py-2">
          <p className="text-white/30 text-[10px]">Habilidades</p>
          <div className="flex gap-1 flex-wrap mt-1">
            {['SEO', 'WordPress', 'Next.js'].map(s => (
              <span key={s} className="text-[10px] bg-[#6c63ff]/15 text-[#a5b4fc] px-2 py-0.5 rounded-full">{s}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Approval flow */}
      <div className="rounded-2xl bg-green-500/10 border border-green-500/20 p-3 flex items-center gap-3">
        <span className="text-2xl">✅</span>
        <div>
          <p className="text-green-400 text-xs font-bold">Solicitud aprobada</p>
          <p className="text-white/30 text-xs">Escribe /acceder en @EchoMx_Bot</p>
        </div>
      </div>
    </div>
  )
}

// ─── Mockup: Portfolio Page ───────────────────────────────────────────────────

function MockPortfolio() {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.05] p-5 shadow-2xl shadow-black/40">
      {/* URL bar */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500/50" />
          <div className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
        </div>
        <div className="flex-1 h-5 bg-white/5 rounded-md flex items-center px-2">
          <span className="text-white/20 text-[9px]">echometrics.com/<span className="text-[#6c63ff]">devs/maria-garcia</span></span>
        </div>
      </div>

      {/* Dev card */}
      <div className="flex items-start gap-3 mb-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#6c63ff] to-purple-700 flex items-center justify-center text-xl flex-shrink-0">
          👩‍💻
        </div>
        <div>
          <p className="text-white font-bold">María García</p>
          <p className="text-[#a5b4fc] text-xs">SEO Técnico · WordPress · Next.js</p>
          <p className="text-white/30 text-xs">📍 Ciudad de México, MX</p>
        </div>
      </div>

      {/* Projects */}
      <p className="text-white/30 text-xs uppercase tracking-wide mb-2">Proyectos</p>
      <div className="grid grid-cols-2 gap-2">
        {[
          { name: 'SEO · restaurante.com', seo: '+34pts' },
          { name: 'Web · panaderia.mx', seo: '+22pts' },
        ].map(p => (
          <div key={p.name} className="rounded-xl bg-white/5 p-3">
            <p className="text-white/60 text-[10px] truncate">{p.name}</p>
            <p className="text-green-400 text-xs font-bold mt-1">SEO {p.seo}</p>
          </div>
        ))}
      </div>

      <div className="mt-3 rounded-xl bg-[#6c63ff]/10 border border-[#6c63ff]/20 py-2 text-center">
        <span className="text-[#a5b4fc] text-xs font-medium">🌐 Indexado en Google</span>
      </div>
    </div>
  )
}

// ─── Mockup: Task Telegram ────────────────────────────────────────────────────

function MockTaskTelegram() {
  return (
    <div className="space-y-3">
      {/* Telegram group message */}
      <div className="rounded-3xl border border-white/10 bg-white/[0.05] p-5">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-full bg-[#6c63ff]/20 flex items-center justify-center text-sm">⚡</div>
          <div>
            <p className="text-white/70 text-xs font-bold">Echo Metrics · Tareas Dev</p>
            <p className="text-white/25 text-[10px]">Grupo de Telegram</p>
          </div>
        </div>
        <div className="rounded-2xl bg-[#6c63ff]/10 border border-[#6c63ff]/20 p-3 text-xs space-y-1">
          <p className="text-white/80 font-bold">🆕 TAREA DISPONIBLE</p>
          <p className="text-white/60">📌 Corrección SEO On-Page</p>
          <p className="text-white/60">🏢 restaurante en Chicago</p>
          <p className="text-green-400 font-bold">💰 $315 USD · 4 hrs est.</p>
        </div>
        <motion.button
          className="w-full mt-3 bg-[#6c63ff] text-white text-xs font-bold py-2.5 rounded-xl"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          ✅ Aceptar tarea
        </motion.button>
      </div>

      {/* Portal dev mini */}
      <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-3 flex items-center justify-between">
        <div>
          <p className="text-white/50 text-xs">En progreso</p>
          <p className="text-white text-sm font-medium">Corrección On-Page</p>
        </div>
        <span className="text-xs bg-blue-500/15 text-blue-400 border border-blue-500/20 px-2 py-1 rounded-lg">🔵 Activa</span>
      </div>
    </div>
  )
}

// ─── Mockup: Dev Payment ──────────────────────────────────────────────────────

function MockDevPayment() {
  return (
    <div className="space-y-3">
      {/* Telegram pago recibido */}
      <motion.div
        className="rounded-3xl border border-green-500/20 bg-green-500/8 p-5"
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        viewport={{ once: false }}
      >
        <div className="flex items-center gap-3 mb-3">
          <span className="text-2xl">💸</span>
          <div>
            <p className="text-green-400 font-bold text-sm">¡Pago enviado!</p>
            <p className="text-green-400/50 text-xs">@EchoMx_Bot · ahora</p>
          </div>
        </div>
        <p className="text-white/60 text-sm">📌 Corrección On-Page · restaurante.com</p>
        <p className="text-green-400 font-black text-2xl mt-1">$315 USD <span className="text-sm font-normal text-white/30">SPEI</span></p>
      </motion.div>

      {/* Portafolio actualizado */}
      <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
        <p className="text-white/30 text-xs mb-2">Tu portafolio actualizado automáticamente</p>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#6c63ff]/10 p-2.5">
            <span className="text-lg">🌐</span>
          </div>
          <div>
            <p className="text-white/70 text-sm">echometrics.com/devs/maria</p>
            <p className="text-green-400 text-xs">+1 proyecto · SEO +34pts</p>
          </div>
        </div>
      </div>

      {/* Tier progress */}
      <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-3 flex items-center gap-3">
        <span className="text-xl">🏆</span>
        <div className="flex-1">
          <p className="text-white/60 text-xs">Progreso este mes</p>
          <div className="w-full h-1.5 bg-white/10 rounded-full mt-1.5 overflow-hidden">
            <div className="h-full w-3/5 bg-amber-400 rounded-full" />
          </div>
        </div>
        <p className="text-amber-400 text-xs font-bold">3/5 Pro</p>
      </div>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function ComoFuncionaClient() {
  // Slides cliente
  const clientSlides = [
    <Slide key="c1" step={1} stepOf={3} title="Auditoría gratuita" accent="#6c63ff"
      desc="Ingresas tu dominio y datos de contacto. En segundos analizamos tu sitio con Google PageSpeed y te mostramos exactamente qué está fallando — con precio fijo para cada solución."
      visual={<MockAuditReport />} />,
    <Slide key="c2" step={2} stepOf={3} title="Contratas lo que necesitas" accent="#a78bfa"
      desc="Seleccionas los servicios, pagas con Stripe de forma segura y tu proyecto se activa automáticamente. Sin llamadas de ventas, sin esperas, sin contratos forzados."
      visual={<MockPayment />} />,
    <Slide key="c3" step={3} stepOf={3} title="Apruebas y ves resultados" accent="#34d399"
      desc="Recibes notificaciones en Telegram cuando el trabajo está listo. Revisas el entregable en tu portal privado y lo apruebas con un clic. Tu sitio mejora, Google lo nota."
      visual={<MockPortal />} />,
  ]

  // Slides dev
  const devSlides = [
    <Slide key="d1" step={1} stepOf={4} title="Te registras y te aprueban" accent="#6c63ff"
      desc="Completas tu perfil en 5 minutos: habilidades, disponibilidad, links de GitHub o GitLab. El equipo revisa tu solicitud en 1–2 días hábiles y te confirma por Telegram."
      visual={<MockDevReg />} />,
    <Slide key="d2" step={2} stepOf={4} title="Tu portafolio se genera solo" accent="#a78bfa"
      desc="Conectas GitHub, GitLab o Behance. Echo Metrics importa tus repositorios y proyectos automáticamente y publica tu perfil en echometrics.com/devs/tu-nombre — indexado en Google."
      visual={<MockPortfolio />} />,
    <Slide key="d3" step={3} stepOf={4} title="Tomas proyectos reales" accent="#60a5fa"
      desc="En el grupo de Telegram ves las tareas disponibles con precio, alcance y tecnologías requeridas. Las aceptas con un clic. Scope claro, sin negociación, sin reuniones innecesarias."
      visual={<MockTaskTelegram />} />,
    <Slide key="d4" step={4} stepOf={4} title="Entregas, cobras y creces" accent="#34d399"
      desc="Subes el entregable al portal, el cliente lo aprueba y recibes el pago por SPEI en 3 días hábiles. Tu portafolio se actualiza automáticamente con el resultado del proyecto."
      visual={<MockDevPayment />} />,
  ]

  return (
    <div className="bg-[#0a0a12] text-white">

      {/* ══ HERO ════════════════════════════════════════════════ */}
      <section className="relative py-28 px-6 text-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <motion.div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-[#6c63ff]/8 blur-[100px]"
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 6, repeat: Infinity }}
          />
        </div>
        <div className="relative max-w-3xl mx-auto">
          <AnimateIn>
            <p className="text-[#6c63ff] text-sm font-bold uppercase tracking-[0.2em] mb-4">La plataforma</p>
            <h1 className="text-[clamp(40px,7vw,80px)] font-black leading-[0.95] tracking-tighter mb-5">
              Cómo funciona<br /><span className="text-white/30">Echo Metrics</span>
            </h1>
            <p className="text-white/50 text-xl leading-relaxed max-w-xl mx-auto">
              Un sistema completo que conecta negocios locales con especialistas digitales. Transparente, medible y sin sorpresas.
            </p>
          </AnimateIn>

          <AnimateIn delay={0.2} className="flex justify-center gap-6 mt-8">
            <a href="#cliente" className="flex items-center gap-2 rounded-2xl border border-white/10 hover:border-[#6c63ff]/40 bg-white/[0.03] hover:bg-[#6c63ff]/5 px-5 py-3 text-sm font-medium text-white/60 hover:text-[#a5b4fc] transition-all">
              🏢 Para tu negocio
            </a>
            <a href="#dev" className="flex items-center gap-2 rounded-2xl border border-white/10 hover:border-green-500/30 bg-white/[0.03] hover:bg-green-500/5 px-5 py-3 text-sm font-medium text-white/60 hover:text-green-400 transition-all">
              👨‍💻 Para desarrolladores
            </a>
          </AnimateIn>
        </div>
      </section>

      {/* ══ SECTION LABEL: CLIENTE ══════════════════════════════ */}
      <div id="cliente" className="scroll-mt-0 bg-[#0d0a1a]">
        <div className="max-w-5xl mx-auto px-6 pt-16 pb-2">
          <AnimateIn>
            <div className="flex items-center gap-4 mb-2">
              <div className="w-10 h-10 rounded-2xl bg-[#6c63ff]/15 border border-[#6c63ff]/20 flex items-center justify-center">
                🏢
              </div>
              <div>
                <p className="text-white/30 text-xs uppercase tracking-widest">Flujo 1</p>
                <h2 className="text-2xl font-black text-white">Para tu negocio</h2>
              </div>
            </div>
            <p className="text-white/30 text-sm ml-14 pb-6">
              Scroll hacia abajo para ver cada paso →
            </p>
          </AnimateIn>
        </div>
      </div>

      {/* ══ SCROLL HORIZONTAL: CLIENTE (3 slides × 100vh) ═══════ */}
      <HorizontalScroll
        slides={clientSlides}
        slideLabels={['Auditoría gratuita', 'Contratación', 'Resultados']}
        bgClassName="bg-[#0d0a1a]"
        heightPerSlide={100}
      />

      {/* ══ SECTION LABEL: DEV ══════════════════════════════════ */}
      <div id="dev" className="scroll-mt-0 bg-[#080e12]">
        <div className="max-w-5xl mx-auto px-6 pt-16 pb-2">
          <AnimateIn>
            <div className="flex items-center gap-4 mb-2">
              <div className="w-10 h-10 rounded-2xl bg-green-500/15 border border-green-500/20 flex items-center justify-center">
                👨‍💻
              </div>
              <div>
                <p className="text-white/30 text-xs uppercase tracking-widest">Flujo 2</p>
                <h2 className="text-2xl font-black text-white">Para desarrolladores</h2>
              </div>
            </div>
            <p className="text-white/30 text-sm ml-14 pb-6">
              Scroll hacia abajo para ver cada paso →
            </p>
          </AnimateIn>
        </div>
      </div>

      {/* ══ SCROLL HORIZONTAL: DEV (4 slides × 100vh) ══════════ */}
      <HorizontalScroll
        slides={devSlides}
        slideLabels={['Registro', 'Portafolio generado', 'Proyectos', 'Cobras y creces']}
        bgClassName="bg-[#080e12]"
        heightPerSlide={100}
      />

      {/* ══ COMPARATIVA RÁPIDA ══════════════════════════════════ */}
      <section className="py-24 px-6 bg-[#0a0a12] border-t border-white/5">
        <div className="max-w-4xl mx-auto">
          <AnimateIn className="text-center mb-14">
            <h2 className="text-[clamp(32px,5vw,56px)] font-black leading-tight">
              Dos flujos.<br /><span className="text-white/30">Un sistema.</span>
            </h2>
          </AnimateIn>

          <div className="grid sm:grid-cols-2 gap-5">
            <AnimateIn delay={0}>
              <div className="rounded-3xl border border-[#6c63ff]/20 bg-[#6c63ff]/5 p-7 h-full">
                <div className="text-3xl mb-4">🏢</div>
                <h3 className="text-white font-black text-xl mb-3">Para tu negocio</h3>
                <ul className="space-y-2 text-sm text-white/50">
                  {['Auditoría gratuita en 60 segundos','Precios fijos, sin negociación','Pago con Stripe, activación inmediata','Portal privado para aprobar entregables','Notificaciones en Telegram','Sin contratos forzados'].map(i => (
                    <li key={i} className="flex items-center gap-2"><span className="text-[#6c63ff]">✓</span>{i}</li>
                  ))}
                </ul>
                <a href="/#auditoria" className="mt-6 inline-block bg-[#6c63ff] hover:bg-[#5a54e6] text-white font-bold px-6 py-3 rounded-2xl transition-colors text-sm">
                  Auditar mi sitio →
                </a>
              </div>
            </AnimateIn>

            <AnimateIn delay={0.1}>
              <div className="rounded-3xl border border-green-500/20 bg-green-500/5 p-7 h-full">
                <div className="text-3xl mb-4">👨‍💻</div>
                <h3 className="text-white font-black text-xl mb-3">Para especialistas</h3>
                <ul className="space-y-2 text-sm text-white/50">
                  {['Proyectos con scope claro y precio fijo','Portafolio SEO generado automáticamente','Pago por SPEI en 3 días hábiles','Sin exclusividad ni jornada mínima','Crece de nivel con cada proyecto','Facturación CFDI requerida'].map(i => (
                    <li key={i} className="flex items-center gap-2"><span className="text-green-400">✓</span>{i}</li>
                  ))}
                </ul>
                <Link href="/desarrolladores" className="mt-6 inline-block bg-green-500 hover:bg-green-400 text-white font-bold px-6 py-3 rounded-2xl transition-colors text-sm">
                  Registrarme →
                </Link>
              </div>
            </AnimateIn>
          </div>
        </div>
      </section>

      {/* ══ CTA ════════════════════════════════════════════════ */}
      <section className="py-24 px-6 bg-gradient-to-b from-[#0a0a12] to-[#100a22] border-t border-white/5">
        <AnimateIn className="text-center max-w-xl mx-auto">
          <h2 className="text-[clamp(36px,6vw,64px)] font-black leading-tight mb-6">
            ¿Tienes preguntas?
          </h2>
          <p className="text-white/50 mb-8">Nuestro equipo responde en minutos por Telegram.</p>
          <div className="flex gap-3 justify-center flex-wrap">
            <a href="https://t.me/EchoMx_Bot" target="_blank" rel="noreferrer"
              className="bg-[#6c63ff] hover:bg-[#5a54e6] text-white font-bold px-8 py-4 rounded-2xl transition-all shadow-lg shadow-[#6c63ff]/20">
              Hablar por Telegram
            </a>
            <Link href="/nosotros" className="border border-white/15 hover:border-white/30 text-white/50 hover:text-white px-8 py-4 rounded-2xl transition-all">
              Sobre nosotros →
            </Link>
          </div>
        </AnimateIn>
      </section>

    </div>
  )
}
