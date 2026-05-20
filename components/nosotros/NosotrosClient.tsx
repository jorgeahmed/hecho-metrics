'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import ScrollStory from '@/components/ui/ScrollStory'
import AnimateIn, { StaggerContainer, StaggerItem } from '@/components/ui/AnimateIn'

// ─── Shared frame styles ──────────────────────────────────────────────────────

function FrameWrap({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`w-full h-full flex flex-col items-center justify-center px-6 text-center max-w-4xl mx-auto ${className ?? ''}`}>
      {children}
    </div>
  )
}

function BigStat({ value, label, sub }: { value: string; label: string; sub?: string }) {
  return (
    <FrameWrap>
      <p className="text-[clamp(80px,18vw,200px)] font-black leading-none text-white tracking-tighter">
        {value}
      </p>
      <p className="mt-4 text-[clamp(20px,3vw,36px)] font-bold text-white/70 max-w-lg leading-tight">
        {label}
      </p>
      {sub && <p className="mt-3 text-lg text-white/30">{sub}</p>}
    </FrameWrap>
  )
}

function PlaybookFrame({ icon, title, desc }: { icon: string; title: string; desc: string }) {
  return (
    <FrameWrap>
      <div className="w-20 h-20 rounded-3xl bg-[#6c63ff]/15 border border-[#6c63ff]/20 flex items-center justify-center text-4xl mb-6">
        {icon}
      </div>
      <h3 className="text-[clamp(28px,5vw,52px)] font-black text-white leading-tight mb-4">{title}</h3>
      <p className="text-[clamp(16px,2vw,22px)] text-white/50 leading-relaxed max-w-xl">{desc}</p>
    </FrameWrap>
  )
}

function MetricFrame({
  icon, name, score, color, desc, example
}: {
  icon: string; name: string; score: number; color: string; desc: string; example: string
}) {
  return (
    <FrameWrap>
      <p className="text-5xl mb-4">{icon}</p>
      <p className="text-white/40 text-sm font-bold uppercase tracking-widest mb-2">{name}</p>

      {/* Score gauge */}
      <div className="flex items-end justify-center gap-2 my-4">
        <span className={`text-[clamp(64px,14vw,140px)] font-black leading-none ${color} tabular-nums`}>
          {score}
        </span>
        <span className="text-4xl text-white/20 mb-4">/100</span>
      </div>

      {/* Bar */}
      <div className="w-64 h-2 bg-white/10 rounded-full overflow-hidden mb-6">
        <motion.div
          className={`h-full rounded-full bg-current ${color}`}
          initial={{ width: 0 }}
          whileInView={{ width: `${score}%` }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          viewport={{ once: false }}
        />
      </div>

      <p className="text-white/60 text-base leading-relaxed max-w-md">{desc}</p>
      <p className="mt-3 text-white/30 text-sm italic max-w-md">{example}</p>
    </FrameWrap>
  )
}

function ROIFrame({ investment, monthly, annual, roi }: { investment: string; monthly: string; annual: string; roi: string }) {
  return (
    <FrameWrap>
      <p className="text-white/30 text-sm font-bold uppercase tracking-widest mb-8">Retorno de inversión</p>
      <div className="flex items-center gap-6 flex-wrap justify-center">
        <div className="text-center">
          <p className="text-white/40 text-xs mb-1">Inversión</p>
          <p className="text-4xl font-black text-white">{investment}</p>
        </div>
        <div className="text-4xl text-[#6c63ff] font-black">→</div>
        <div className="text-center">
          <p className="text-white/40 text-xs mb-1">Ingreso adicional/mes</p>
          <p className="text-4xl font-black text-green-400">{monthly}</p>
        </div>
        <div className="text-4xl text-white/20 font-black">×12</div>
        <div className="text-center">
          <p className="text-white/40 text-xs mb-1">Año 1</p>
          <p className="text-4xl font-black text-green-400">{annual}</p>
        </div>
      </div>
      <div className="mt-10 rounded-3xl border border-green-500/20 bg-green-500/5 px-10 py-5">
        <p className="text-green-400 font-black text-[clamp(40px,8vw,80px)] leading-none">{roi}</p>
        <p className="text-green-400/60 text-lg mt-1">de retorno en el primer año</p>
      </div>
      <p className="text-white/20 text-xs mt-6">Cálculo conservador · Solo considera clientes nuevos directos</p>
    </FrameWrap>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function NosotrosClient() {
  return (
    <div className="bg-[#080810] text-white">

      {/* ══ HERO ════════════════════════════════════════════════════════════ */}
      <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
        {/* Animated glow orbs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.div
            className="absolute top-1/4 left-1/4 w-[600px] h-[600px] rounded-full bg-[#6c63ff]/12 blur-[100px]"
            animate={{ scale: [1, 1.1, 1], opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-purple-800/10 blur-[80px]"
            animate={{ scale: [1.1, 1, 1.1], opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          />
        </div>

        <motion.div
          className="relative z-10 text-center px-6 max-w-5xl mx-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2 }}
        >
          <motion.p
            className="text-[#6c63ff] text-sm font-bold uppercase tracking-[0.2em] mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
          >
            Hecho por latinos · Para negocios latinos
          </motion.p>

          <motion.h1
            className="text-[clamp(40px,8vw,100px)] font-black leading-[0.95] tracking-tighter mb-8"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            Tu comida es{' '}
            <span className="text-[#6c63ff]">la mejor</span>
            <br />del vecindario.
            <br /><span className="text-white/30">Google no lo sabe.</span>
          </motion.h1>

          <motion.p
            className="text-[clamp(18px,2.5vw,26px)] text-white/50 leading-relaxed max-w-2xl mx-auto mb-10"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.8 }}
          >
            Somos un equipo de latinos que se dio cuenta de algo: los mejores restaurantes de nuestra comunidad son invisibles en internet. Eso tiene solución técnica.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.6 }}
          >
            <a href="/#auditoria"
              className="inline-flex items-center gap-2 bg-[#6c63ff] hover:bg-[#5a54e6] text-white font-bold px-8 py-4 rounded-2xl transition-all shadow-2xl shadow-[#6c63ff]/25 hover:-translate-y-0.5 text-lg">
              Audita tu sitio gratis
            </a>
          </motion.div>
        </motion.div>

        {/* Scroll cue */}
        <motion.div
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <span className="text-white/20 text-xs uppercase tracking-widest">Scroll</span>
          <div className="w-px h-10 bg-gradient-to-b from-white/20 to-transparent" />
        </motion.div>
      </section>

      {/* ══ STORY 1: EL MERCADO (5 frames × 120vh = 600vh) ═════════════════ */}
      <ScrollStory
        bgClassName="bg-[#080810]"
        heightPerFrame={120}
        frames={[
          <BigStat key="s1" value="50K+" label="restaurantes y negocios latinos en EE.UU." sub="Comida increíble. Historias reales. Décadas de trabajo." />,
          <BigStat key="s2" value="73%" label="son invisibles en Google" sub='Cuando alguien busca "restaurante mexicano cerca", no aparecen.' />,
          <BigStat key="s3" value="84%" label="de búsquedas locales terminan en visita o llamada" sub="La gente SÍ usa Google para encontrar dónde comer." />,
          <FrameWrap key="s4">
            <p className="text-[clamp(28px,5vw,52px)] font-black text-white/30 mb-4">El negocio de al lado</p>
            <p className="text-[clamp(40px,8vw,80px)] font-black text-white leading-tight">aparece primero.</p>
            <p className="mt-6 text-xl text-white/40 max-w-xl">No porque tenga mejor comida. Sino porque alguien configuró bien su presencia digital.</p>
          </FrameWrap>,
          <FrameWrap key="s5">
            <p className="text-[clamp(56px,12vw,120px)] font-black text-[#6c63ff] leading-none">Eso tiene</p>
            <p className="text-[clamp(56px,12vw,120px)] font-black text-white leading-none">arreglo.</p>
            <p className="mt-8 text-xl text-white/40">Técnico, medible y a precio justo.</p>
          </FrameWrap>,
        ]}
      />

      {/* ══ STORY 2: EL PLAYBOOK (6 frames) ═══════════════════════════════ */}
      <div className="bg-[#0d0a1a]">
        <div className="max-w-4xl mx-auto px-6 pt-20 pb-4 text-center">
          <AnimateIn>
            <p className="text-[#6c63ff] text-sm font-bold uppercase tracking-widest mb-3">El secreto</p>
            <h2 className="text-[clamp(36px,6vw,72px)] font-black leading-tight">
              Así se posicionan los negocios<br />
              <span className="text-white/30">más exitosos</span>
            </h2>
          </AnimateIn>
        </div>
      </div>

      <ScrollStory
        bgClassName="bg-[#0d0a1a]"
        heightPerFrame={130}
        frames={[
          <PlaybookFrame key="p1" icon="📍"
            title="Google Business Profile"
            desc="Fotos profesionales, horario correcto, menú cargado, atributos completos. Cada campo que falta = visibilidad perdida. Es gratis hacerlo bien." />,
          <PlaybookFrame key="p2" icon="⚡"
            title="Velocidad de carga"
            desc="El 53% de usuarios abandona si el sitio tarda más de 3 segundos. Si tu menú digital tarda 8 segundos en teléfono, la mitad de tus clientes ya se fue." />,
          <PlaybookFrame key="p3" icon="⭐"
            title="Gestión de reseñas"
            desc="Los negocios que responden todas sus reseñas tienen 12% más visitas. Google premia la actividad. Ignorar una reseña negativa cuesta más que responderla." />,
          <PlaybookFrame key="p4" icon="🔖"
            title="Schema Markup"
            desc="Código invisible que le habla directamente a Google: 'soy un restaurante, tengo este menú, estos horarios, estas formas de pago'. Sin él, Google adivina — y adivina mal." />,
          <PlaybookFrame key="p5" icon="🗂️"
            title="Consistencia NAP"
            desc="Mismo nombre, misma dirección, mismo teléfono en Google, Yelp, TripAdvisor, Facebook. Una sola inconsistencia baja tu ranking en todos." />,
          <PlaybookFrame key="p6" icon="📱"
            title="Experiencia móvil"
            desc="78% de búsquedas de restaurantes son desde el teléfono. Si tu sitio no se ve bien en móvil, Google te penaliza directamente en resultados de búsqueda." />,
        ]}
      />

      {/* ══ STORY 3: LAS 4 MÉTRICAS (4 frames) ═════════════════════════════ */}
      <div className="bg-[#050508]">
        <div className="max-w-4xl mx-auto px-6 pt-20 pb-4 text-center">
          <AnimateIn>
            <p className="text-[#6c63ff] text-sm font-bold uppercase tracking-widest mb-3">La auditoría</p>
            <h2 className="text-[clamp(36px,6vw,72px)] font-black leading-tight">
              Las 4 notas que Google<br />
              <span className="text-white/30">le pone a tu sitio</span>
            </h2>
          </AnimateIn>
        </div>
      </div>

      <ScrollStory
        bgClassName="bg-[#050508]"
        heightPerFrame={140}
        frames={[
          <MetricFrame key="m1" icon="⚡" name="Performance — Velocidad" score={91}
            color="text-blue-400"
            desc="¿Cuánto tarda en cargar tu sitio? Bajo 50 = más de 5 segundos en teléfono. Google te manda al fondo de resultados. Arriba de 90 = menos de 2 segundos. Los clientes se quedan."
            example="Caso real: restaurante en Houston pasó de 38 a 91. Visitas orgánicas +34% en 6 semanas." />,
          <MetricFrame key="m2" icon="🔍" name="SEO — Visibilidad" score={89}
            color="text-green-400"
            desc="¿Puede Google leer y entender tu negocio? Un SEO bajo significa que Google no sabe con certeza qué vendes ni dónde estás. No puede mostrarte aunque quiera."
            example="Problemas típicos: sin meta description, imágenes sin texto alt, títulos duplicados, links rotos." />,
          <MetricFrame key="m3" icon="♿" name="Accesibilidad" score={88}
            color="text-amber-400"
            desc="¿Pueden usar tu sitio clientes mayores, con dificultades visuales o desde un teléfono viejo? Google valora que todos puedan tener una buena experiencia."
            example="Bonus: sitios accesibles tienen automáticamente mejor SEO. Son dos por el precio de uno." />,
          <MetricFrame key="m4" icon="🛡️" name="Best Practices — Seguridad" score={95}
            color="text-purple-400"
            desc="HTTPS activo, código actualizado, sin errores de consola. Chrome muestra 'Sitio no seguro' en sitios sin certificado SSL. Eso elimina el 30% de visitantes instantáneamente."
            example="Google penaliza activamente los sitios no seguros desde 2018. Es lo mínimo indispensable." />,
        ]}
      />

      {/* ══ STORY 4: EL ROI (3 frames) ════════════════════════════════════ */}
      <div className="bg-[#080810]">
        <div className="max-w-4xl mx-auto px-6 pt-20 pb-4 text-center">
          <AnimateIn>
            <p className="text-[#6c63ff] text-sm font-bold uppercase tracking-widest mb-3">Los números</p>
            <h2 className="text-[clamp(36px,6vw,72px)] font-black leading-tight">
              ¿Cuánto vale aparecer<br />
              <span className="text-white/30">en Google?</span>
            </h2>
          </AnimateIn>
        </div>
      </div>

      <ScrollStory
        bgClassName="bg-[#080810]"
        heightPerFrame={130}
        frames={[
          <ROIFrame key="r1" investment="$315" monthly="+$135" annual="+$1,620" roi="414%" />,
          <ROIFrame key="r2" investment="$360" monthly="+$180" annual="+$2,160" roi="500%" />,
          <ROIFrame key="r3" investment="$450" monthly="+$315" annual="+$3,780" roi="740%" />,
        ]}
      />

      {/* ══ VENTAJAS — grid estático ════════════════════════════════════════ */}
      <section className="py-28 px-6 bg-[#0a0810]">
        <div className="max-w-5xl mx-auto">
          <AnimateIn className="text-center mb-16">
            <p className="text-[#6c63ff] text-sm font-bold uppercase tracking-widest mb-3">Por qué nosotros</p>
            <h2 className="text-[clamp(36px,6vw,64px)] font-black leading-tight">
              Lo que nos hace<br />
              <span className="text-white/30">diferentes</span>
            </h2>
          </AnimateIn>

          <StaggerContainer className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: '🇲🇽', t: 'Entendemos tu negocio', d: 'No somos una agencia genérica. Sabemos qué es un restaurante familiar y las prioridades reales de un negocio latino en EE.UU.' },
              { icon: '💡', t: 'Precios fijos públicos', d: 'Ninguna agencia gringa te dice cuánto cuesta antes de la llamada de ventas. Nosotros lo publicamos. $315 es $315.' },
              { icon: '📊', t: 'Diagnóstico real', d: 'Usamos Google PageSpeed Insights en tiempo real — la misma herramienta que Google. No es un formulario disfrazado de análisis.' },
              { icon: '⚡', t: 'Sin contratos forzados', d: 'Servicios puntuales = pago único. Sin mensualidades obligatorias. Sin permanencia mínima.' },
              { icon: '🤝', t: 'Especialistas verificados', d: 'Cada técnico tiene portafolio verificado, documentación fiscal completa y contrato de confidencialidad.' },
              { icon: '📱', t: 'Todo en español', d: 'Telegram, reportes y soporte en español. Sin confusión de términos técnicos. Sin barreras de idioma.' },
            ].map(({ icon, t, d }) => (
              <StaggerItem key={t}>
                <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-6 h-full hover:border-[#6c63ff]/30 hover:bg-[#6c63ff]/5 transition-all group">
                  <div className="text-3xl mb-3">{icon}</div>
                  <h3 className="text-white font-bold mb-2 group-hover:text-[#a5b4fc] transition-colors">{t}</h3>
                  <p className="text-white/40 text-sm leading-relaxed">{d}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* ══ NUESTRA HISTORIA ════════════════════════════════════════════════ */}
      <section className="py-28 px-6 bg-[#080810] border-t border-white/5">
        <div className="max-w-3xl mx-auto">
          <AnimateIn className="mb-10">
            <p className="text-[#6c63ff] text-sm font-bold uppercase tracking-widest mb-3">Quiénes somos</p>
            <h2 className="text-[clamp(36px,6vw,64px)] font-black leading-tight">
              Lo vimos y dijimos:<br />
              <span className="text-white/30">hay que hacer algo.</span>
            </h2>
          </AnimateIn>
          <AnimateIn delay={0.1}>
            <p className="text-white/60 text-lg leading-relaxed mb-5">
              Echo Metrics nació de conversaciones entre miembros de la comunidad latina en EE.UU. que trabajaban en tecnología y veían todos los días la misma historia: restaurantes increíbles con recetas de décadas — completamente invisibles en Google.
            </p>
            <p className="text-white/60 text-lg leading-relaxed mb-5">
              El dueño de la taquería que lleva 18 años en el mismo local tiene más reseñas de boca en boca que cualquier cadena de comida rápida a dos cuadras. Pero en Google Maps aparece en la posición 9. El de la cadena con 3 fotos genéricas aparece primero.
            </p>
            <p className="text-white/60 text-lg leading-relaxed">
              No es justo. Y tiene solución técnica.
            </p>
          </AnimateIn>

          <AnimateIn delay={0.2} className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-7">
            <p className="text-white/60 text-lg italic leading-relaxed">
              &ldquo;Nuestra ventaja es que entendemos los dos mundos: sabemos cómo funciona Google por dentro y sabemos cómo funciona un negocio latino por dentro.&rdquo;
            </p>
            <p className="text-white/30 text-sm mt-4">— Equipo Echo Metrics</p>
          </AnimateIn>
        </div>
      </section>

      {/* ══ CONTACTO ════════════════════════════════════════════════════════ */}
      <section className="py-28 px-6 bg-[#0a0810] border-t border-white/5">
        <div className="max-w-3xl mx-auto">
          <AnimateIn className="mb-10">
            <p className="text-[#6c63ff] text-sm font-bold uppercase tracking-widest mb-3">Hablemos</p>
            <h2 className="text-[clamp(36px,6vw,64px)] font-black leading-tight">
              ¿Tienes preguntas?<br />
              <span className="text-white/30">Escríbenos.</span>
            </h2>
          </AnimateIn>

          <StaggerContainer className="grid sm:grid-cols-2 gap-4 mb-12">
            <StaggerItem>
              <a href="https://t.me/EchoMx_Bot" target="_blank" rel="noreferrer"
                className="flex items-center gap-4 rounded-2xl border border-[#6c63ff]/20 bg-[#6c63ff]/5 hover:bg-[#6c63ff]/10 p-5 transition-all group">
                <span className="text-3xl">📱</span>
                <div>
                  <p className="text-white font-bold group-hover:text-[#a5b4fc] transition-colors">Telegram</p>
                  <p className="text-white/40 text-sm">Respuesta en minutos</p>
                  <p className="text-[#6c63ff] text-sm mt-0.5">@EchoMx_Bot</p>
                </div>
              </a>
            </StaggerItem>
            <StaggerItem>
              <a href="mailto:ventas@echometrics.com"
                className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] p-5 transition-all group">
                <span className="text-3xl">✉️</span>
                <div>
                  <p className="text-white font-bold">Correo electrónico</p>
                  <p className="text-white/40 text-sm">Respuesta en menos de 24h</p>
                  <p className="text-white/50 text-sm mt-0.5">ventas@echometrics.com</p>
                </div>
              </a>
            </StaggerItem>
          </StaggerContainer>
        </div>
      </section>

      {/* ══ BLOG (PRÓXIMAMENTE) ════════════════════════════════════════════ */}
      <section className="py-20 px-6 bg-[#080810] border-t border-white/5">
        <div className="max-w-2xl mx-auto text-center">
          <AnimateIn>
            <p className="text-[#6c63ff] text-sm font-bold uppercase tracking-widest mb-3">Blog</p>
            <h2 className="text-3xl font-black text-white mb-4">Conocimiento abierto</h2>
            <p className="text-white/50 mb-8">
              Guías prácticas de SEO local y marketing digital para negocios latinos en EE.UU. En español. Sin paywalls. Próximamente.
            </p>
            <div className="rounded-3xl border border-dashed border-white/15 bg-white/[0.02] p-10">
              <p className="text-4xl mb-4">📝</p>
              <p className="text-white/40 font-medium mb-4">Blog en construcción</p>
              <div className="flex gap-2 max-w-xs mx-auto">
                <input type="email" placeholder="tu@correo.com"
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-[#6c63ff]/40" />
                <button disabled className="bg-[#6c63ff]/20 text-[#6c63ff]/50 text-sm px-4 rounded-xl cursor-not-allowed">
                  Avisar →
                </button>
              </div>
            </div>
          </AnimateIn>
        </div>
      </section>

      {/* ══ CTA FINAL ══════════════════════════════════════════════════════ */}
      <section className="py-28 px-6 bg-gradient-to-b from-[#0a0810] to-[#120a2a]">
        <AnimateIn className="text-center max-w-2xl mx-auto">
          <h2 className="text-[clamp(36px,6vw,72px)] font-black leading-tight mb-6">
            Empieza con la
            <br /><span className="text-[#6c63ff]">auditoría gratuita.</span>
          </h2>
          <p className="text-white/50 text-lg mb-8">Sin crear cuenta · Sin tarjeta · En 60 segundos</p>
          <a href="/#auditoria"
            className="inline-flex items-center gap-2 bg-[#6c63ff] hover:bg-[#5a54e6] text-white font-bold px-10 py-5 rounded-2xl transition-all text-lg shadow-2xl shadow-[#6c63ff]/30 hover:-translate-y-1">
            Analizar mi sitio →
          </a>
        </AnimateIn>
      </section>

    </div>
  )
}
