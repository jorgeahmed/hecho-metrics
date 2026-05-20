'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import AuditForm from '@/components/landing/AuditForm'
import CatalogSection from '@/components/landing/CatalogSection'
import Footer from '@/components/landing/Footer'
import ScrollToTopButton from '@/components/landing/ScrollToTopButton'
import AnimateIn, { StaggerContainer, StaggerItem } from '@/components/ui/AnimateIn'

const TESTIMONIOS = [
  { quote: 'En 3 semanas aparecimos en el top 3 de Google Maps. Increíble.', name: 'Carlos M.', biz: 'Restaurante · Chicago, IL' },
  { quote: 'El reporte fue clarísimo. Sabíamos exactamente qué falla y cuánto costaría arreglarlo.', name: 'Ana R.', biz: 'Cafetería · Houston, TX' },
  { quote: 'Performance pasó de 42 a 91. Las reservas aumentaron 28% en el primer mes.', name: 'Roberto L.', biz: 'Hotel Boutique · Austin, TX' },
]

export default function LandingPage() {
  return (
    <div className="bg-[#0a0a12] text-white">

      {/* ══ HERO ════════════════════════════════════════════════════════════ */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-6 overflow-hidden">
        {/* Background glow */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.div
            className="absolute -top-20 left-1/2 -translate-x-1/2 w-[900px] h-[700px] rounded-full bg-[#6c63ff]/10 blur-[120px]"
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>

        <motion.div
          className="relative z-10 text-center max-w-4xl mx-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          {/* Badge */}
          <motion.div
            className="inline-flex items-center gap-2 rounded-full border border-[#6c63ff]/30 bg-[#6c63ff]/10 px-5 py-2 text-[#6c63ff] text-sm font-medium mb-8"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#6c63ff] animate-pulse" />
            Marketing digital para restaurantes y negocios locales
          </motion.div>

          {/* Headline */}
          <motion.h1
            className="text-[clamp(44px,8vw,96px)] font-black leading-[0.95] tracking-tighter mb-6"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            Más clientes.
            <br />
            <span className="text-[#6c63ff]">Garantizado.</span>
          </motion.h1>

          <motion.p
            className="text-[clamp(18px,2.2vw,24px)] text-white/50 leading-relaxed mb-10 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
          >
            SEO técnico, desarrollo web y presencia en Google Maps para negocios que quieren crecer sin adivinar qué está fallando.
          </motion.p>

          {/* 3 CTAs */}
          <motion.div
            className="flex flex-col sm:flex-row gap-3 justify-center items-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.6 }}
          >
            <a href="#auditoria"
              className="group w-full sm:w-auto flex items-center justify-center gap-2 bg-[#6c63ff] hover:bg-[#5a54e6] text-white font-bold px-8 py-4 rounded-2xl transition-all shadow-xl shadow-[#6c63ff]/20 hover:shadow-[#6c63ff]/35 hover:-translate-y-0.5 text-base">
              📊 Audita tu sitio gratis
            </a>
            <a href="#servicios"
              className="w-full sm:w-auto flex items-center justify-center gap-2 border border-white/15 hover:border-white/30 text-white/60 hover:text-white font-medium px-8 py-4 rounded-2xl transition-all text-base">
              🛍️ Ver servicios
            </a>
            <Link href="/como-funciona"
              className="w-full sm:w-auto text-white/30 hover:text-[#a5b4fc] font-medium px-6 py-4 rounded-2xl transition-colors text-sm">
              Cómo funciona →
            </Link>
          </motion.div>

          {/* Metrics */}
          <motion.div
            className="grid grid-cols-3 gap-6 mt-16 max-w-md mx-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.8 }}
          >
            {[
              { v: '+40%', l: 'tráfico orgánico' },
              { v: '90+', l: 'score objetivo' },
              { v: '$315', l: 'precio promedio' },
            ].map(m => (
              <div key={m.v} className="text-center">
                <p className="text-2xl font-black text-[#6c63ff]">{m.v}</p>
                <p className="text-white/25 text-xs mt-1 leading-tight">{m.l}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Scroll cue */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-px h-12 bg-gradient-to-b from-white/20 to-transparent mx-auto" />
        </motion.div>
      </section>

      {/* ══ AUDITORÍA (form primero) ════════════════════════════════════════ */}
      <section id="auditoria" className="scroll-mt-16 py-24 px-6 bg-[#0d0d1a] border-t border-white/5">
        <div className="max-w-2xl mx-auto">
          <AnimateIn className="text-center mb-10">
            <p className="text-[#6c63ff] text-sm font-bold uppercase tracking-widest mb-3">Auditoría gratuita</p>
            <h2 className="text-[clamp(32px,5vw,56px)] font-black leading-tight mb-4">
              En 60 segundos sabes
              <br /><span className="text-white/40">qué está fallando</span>
            </h2>
            <p className="text-white/50">Completa el formulario y analizamos tu sitio con Google PageSpeed — la misma herramienta que usa Google.</p>
          </AnimateIn>

          <AnimateIn delay={0.1}>
            <div className="rounded-3xl border border-white/8 bg-white/[0.03] backdrop-blur-sm p-6 sm:p-8 shadow-2xl shadow-black/50">
              <AuditForm />
            </div>
            <p className="text-center text-white/20 text-xs mt-4">Sin spam · Sin crear cuenta · Sin tarjeta</p>
          </AnimateIn>
        </div>
      </section>

      {/* ══ PROCESO — 3 pasos ══════════════════════════════════════════════ */}
      <section className="py-24 px-6 bg-[#0a0a12] border-t border-white/5">
        <div className="max-w-5xl mx-auto">
          <AnimateIn className="text-center mb-16">
            <p className="text-[#6c63ff] text-sm font-bold uppercase tracking-widest mb-3">Proceso</p>
            <h2 className="text-[clamp(32px,5vw,56px)] font-black leading-tight">
              Sin complicaciones.<br /><span className="text-white/30">Sin sorpresas.</span>
            </h2>
          </AnimateIn>

          <StaggerContainer className="grid sm:grid-cols-3 gap-5">
            {[
              { n: '01', icon: '🔍', t: 'Auditoría', d: 'Analizamos tu sitio con Google PageSpeed. Problemas exactos, precio fijo por cada solución.' },
              { n: '02', icon: '💳', t: 'Contratas', d: 'Pago seguro con Stripe. Tu proyecto inicia automáticamente, sin esperas ni llamadas de ventas.' },
              { n: '03', icon: '📈', t: 'Resultados', d: 'Especialista asignado, Telegram para seguimiento, portal privado para aprobar entregables.' },
            ].map(({ n, icon, t, d }) => (
              <StaggerItem key={n}>
                <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-6 h-full group hover:border-[#6c63ff]/30 hover:bg-[#6c63ff]/5 transition-all">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-[#6c63ff]/25 font-black text-5xl leading-none tabular-nums">{n}</span>
                    <span className="text-2xl">{icon}</span>
                  </div>
                  <h3 className="text-white font-bold text-lg mb-2 group-hover:text-[#a5b4fc] transition-colors">{t}</h3>
                  <p className="text-white/40 text-sm leading-relaxed">{d}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>

          <AnimateIn delay={0.2} className="text-center mt-10">
            <Link href="/como-funciona" className="text-[#6c63ff] hover:text-[#a5b4fc] text-sm transition-colors">
              Ver flujo completo de la plataforma →
            </Link>
          </AnimateIn>
        </div>
      </section>

      {/* ══ SERVICIOS ══════════════════════════════════════════════════════ */}
      <div id="servicios" className="scroll-mt-16 bg-[#0d0d1a] border-t border-white/5">
        <CatalogSection />
      </div>

      {/* ══ TESTIMONIOS ════════════════════════════════════════════════════ */}
      <section className="py-24 px-6 bg-[#0a0a12] border-t border-white/5">
        <div className="max-w-5xl mx-auto">
          <AnimateIn className="text-center mb-14">
            <p className="text-[#6c63ff] text-sm font-bold uppercase tracking-widest mb-3">Resultados reales</p>
            <h2 className="text-[clamp(32px,5vw,56px)] font-black leading-tight">
              Lo que dicen<br /><span className="text-white/30">nuestros clientes</span>
            </h2>
          </AnimateIn>

          <StaggerContainer className="grid sm:grid-cols-3 gap-5">
            {TESTIMONIOS.map(t => (
              <StaggerItem key={t.name}>
                <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-6 h-full flex flex-col">
                  <div className="flex gap-0.5 mb-4">
                    {[1,2,3,4,5].map(i => <span key={i} className="text-amber-400 text-sm">★</span>)}
                  </div>
                  <p className="text-white/60 text-sm leading-relaxed flex-1">&ldquo;{t.quote}&rdquo;</p>
                  <div className="mt-4 pt-4 border-t border-white/5">
                    <p className="text-white/80 text-xs font-bold">{t.name}</p>
                    <p className="text-white/30 text-xs">{t.biz}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* ══ CTA FINAL ══════════════════════════════════════════════════════ */}
      <section className="py-24 px-6 bg-[#0d0d1a] border-t border-white/5">
        <AnimateIn className="text-center max-w-2xl mx-auto">
          <h2 className="text-[clamp(36px,6vw,64px)] font-black leading-tight mb-5">
            ¿Listo para aparecer
            <br /><span className="text-[#6c63ff]">en la primera página?</span>
          </h2>
          <p className="text-white/50 mb-8 text-lg">Auditoría gratis · Sin contratos · Precios fijos</p>
          <a href="#auditoria"
            className="inline-flex items-center gap-2 bg-[#6c63ff] hover:bg-[#5a54e6] text-white font-bold px-10 py-5 rounded-2xl transition-all shadow-2xl shadow-[#6c63ff]/25 hover:-translate-y-1 text-lg">
            Analizar mi sitio ahora →
          </a>
          <p className="text-white/20 text-xs mt-4">Sin spam · Sin crear cuenta · Sin tarjeta</p>
        </AnimateIn>
      </section>

      <Footer />
      <ScrollToTopButton />
    </div>
  )
}
