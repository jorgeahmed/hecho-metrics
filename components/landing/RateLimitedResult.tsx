'use client'

const TELEGRAM_LINK = process.env.NEXT_PUBLIC_TELEGRAM_CONTACT ?? 'https://t.me/echoMetrics'

interface Props {
  domain: string
}

export default function RateLimitedResult({ domain }: Props) {
  const whatsapp = `https://wa.me/${(process.env.NEXT_PUBLIC_WHATSAPP_CONTACT ?? '521234567890').replace(/\D/g, '')}`

  return (
    <div className="space-y-6">

      {/* ── Header ── */}
      <div className="text-center space-y-3">
        <p className="text-white/40 text-sm">Análisis solicitado para</p>
        <p className="text-[#6c63ff] font-bold text-xl break-all">{domain}</p>
        <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#6c63ff]/30 bg-[#6c63ff]/10">
          <span className="w-2 h-2 rounded-full bg-[#6c63ff] animate-pulse flex-shrink-0" />
          <span className="text-[#6c63ff] text-sm font-bold">Tu sitio está activo ✓ — análisis en espera</span>
        </div>
      </div>

      {/* ── Explicación ── */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
        <h3 className="text-white font-bold text-sm">¿Qué pasó?</h3>
        <p className="text-white/50 text-sm leading-relaxed">
          Confirmamos que <strong className="text-white/70">{domain}</strong> está activo y respondiendo.
          Sin embargo, la API de Google PageSpeed (que usamos para el análisis) tiene un límite de
          consultas gratuitas por día — y lo alcanzamos.
        </p>
        <p className="text-white/50 text-sm leading-relaxed">
          Tu solicitud quedó registrada. Un analista revisará tu sitio manualmente
          y te envía el reporte completo <strong className="text-white/70">en menos de 24 horas</strong>.
        </p>
      </div>

      {/* ── Qué incluye el análisis manual ── */}
      <div className="rounded-2xl border border-green-500/20 bg-green-500/[0.05] p-5">
        <h3 className="text-white text-sm font-bold mb-3 flex items-center gap-2">
          <span className="text-green-400">✓</span> Lo que recibirás sin costo
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {[
            'Puntuaciones reales de Google PageSpeed',
            'Lista de problemas críticos y su prioridad',
            'Presupuesto de solución por servicio',
            'Comparativa vs agencias de EE.UU.',
            'Recomendación de plan según tu presupuesto',
            'PDF descargable del reporte completo',
          ].map(item => (
            <div key={item} className="flex items-start gap-2">
              <span className="text-green-400 text-xs flex-shrink-0 mt-0.5">✓</span>
              <p className="text-white/60 text-xs leading-snug">{item}</p>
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
          💬 Quiero mi análisis completo — contactar ahora
        </a>
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-green-400 text-sm font-medium hover:bg-green-500/20 transition-all"
        >
          📱 Escribir por WhatsApp
        </a>
      </div>

      <p className="text-center text-white/20 text-xs pb-2">
        Tu solicitud ya está registrada · Respuesta en menos de 24 horas
      </p>
    </div>
  )
}
