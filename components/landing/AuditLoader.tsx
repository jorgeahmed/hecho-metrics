'use client'

import { useEffect, useState } from 'react'

const STEPS = [
  'Conectando con tu sitio web...',
  'Analizando velocidad de carga...',
  'Revisando estructura SEO...',
  'Evaluando imágenes y recursos...',
  'Verificando schema markup...',
  'Calculando presupuesto de mejoras...',
  'Generando reporte...',
]

export default function AuditLoader({ domain }: { domain: string }) {
  const [stepIdx, setStepIdx] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setStepIdx(prev => Math.min(prev + 1, STEPS.length - 1))
    }, 650)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col items-center justify-center py-20 gap-8">
      {/* Spinner */}
      <div className="relative w-20 h-20">
        <div className="absolute inset-0 rounded-full border-4 border-white/10" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#6c63ff] animate-spin" />
        <div className="absolute inset-2 rounded-full border-4 border-transparent border-t-[#6c63ff]/40 animate-spin [animation-duration:1.5s] [animation-direction:reverse]" />
      </div>

      {/* Domain */}
      <div className="text-center">
        <p className="text-white/40 text-sm mb-1">Analizando</p>
        <p className="text-white font-bold text-lg">{domain}</p>
      </div>

      {/* Steps */}
      <div className="flex flex-col gap-2 w-full max-w-xs">
        {STEPS.map((step, i) => (
          <div
            key={step}
            className={`flex items-center gap-3 text-sm transition-all duration-300 ${
              i < stepIdx
                ? 'text-[#6c63ff]'
                : i === stepIdx
                ? 'text-white'
                : 'text-white/20'
            }`}
          >
            <span className="text-xs w-4">
              {i < stepIdx ? '✓' : i === stepIdx ? '›' : '·'}
            </span>
            {step}
          </div>
        ))}
      </div>
    </div>
  )
}
