import LegalPage from '@/components/legal/LegalPage'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Política de Cookies — Echo Metrics',
  description: 'Información sobre el uso de cookies y tecnologías de seguimiento en echometrics.com.',
}

export default function CookiesPage() {
  return (
    <LegalPage
      title="Política de Cookies"
      lastUpdated="17 de mayo de 2026"
      sections={[
        {
          id: 'que-son',
          title: '¿Qué son las cookies?',
          content: (
            <p>
              Las cookies son pequeños archivos de texto que los sitios web almacenan en su dispositivo cuando los visita.
              Se utilizan ampliamente para que los sitios funcionen correctamente, para recordar sus preferencias y para
              proporcionar información a los propietarios del sitio. Las cookies no son programas de software y no pueden
              ejecutar código ni transmitir virus.
            </p>
          ),
        },
        {
          id: 'tipos',
          title: 'Tipos de cookies que utilizamos',
          content: (
            <>
              <div className="space-y-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <p className="text-white/70 font-medium text-sm mb-1">🔒 Cookies estrictamente necesarias</p>
                  <p className="text-white/40 text-xs mb-2">Siempre activas — no pueden desactivarse</p>
                  <div className="text-white/50 text-xs space-y-1">
                    <p><code className="text-[#6c63ff]">dev_session</code> — Mantiene la sesión del desarrollador en el Portal Dev. Duración: 7 días.</p>
                    <p><code className="text-[#6c63ff]">sb-*</code> — Cookies de sesión de Supabase Auth para el panel administrativo. Duración: según configuración de sesión.</p>
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <p className="text-white/70 font-medium text-sm mb-1">⚙️ Cookies funcionales</p>
                  <p className="text-white/40 text-xs mb-2">Mejoran la experiencia de uso</p>
                  <div className="text-white/50 text-xs">
                    <p>Actualmente no utilizamos cookies funcionales adicionales más allá de las necesarias para la operación del sistema.</p>
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <p className="text-white/70 font-medium text-sm mb-1">📊 Cookies de análisis</p>
                  <p className="text-white/40 text-xs mb-2">Ayudan a mejorar el sitio</p>
                  <div className="text-white/50 text-xs">
                    <p>No utilizamos Google Analytics ni herramientas de análisis de terceros en la versión actual del sitio.
                    Si esto cambia en el futuro, actualizaremos esta política y solicitaremos su consentimiento.</p>
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <p className="text-white/70 font-medium text-sm mb-1">🎯 Cookies de publicidad y remarketing</p>
                  <p className="text-white/40 text-xs mb-2">Seguimiento para publicidad</p>
                  <div className="text-white/50 text-xs">
                    <p>Actualmente no instalamos cookies de publicidad de terceros (Google Ads, Meta Pixel, etc.). Esta política se actualizará si implementamos dichas tecnologías.</p>
                  </div>
                </div>
              </div>
            </>
          ),
        },
        {
          id: 'terceros',
          title: 'Cookies de terceros',
          content: (
            <>
              <p>Algunos de nuestros proveedores de servicio pueden instalar sus propias cookies:</p>
              <ul className="list-disc list-inside space-y-2 text-white/50 mt-2">
                <li>
                  <strong className="text-white/70">Stripe:</strong> Cuando accede a un link de pago de Stripe, Stripe instala
                  sus propias cookies para detectar fraudes y procesar el pago de forma segura. Consulte la{' '}
                  <a href="https://stripe.com/es-mx/privacy" target="_blank" rel="noreferrer" className="text-[#6c63ff] hover:underline">
                    política de privacidad de Stripe
                  </a>.
                </li>
                <li>
                  <strong className="text-white/70">Google (PageSpeed Insights API):</strong> Las solicitudes a la API de Google
                  para las auditorías se realizan desde nuestro servidor, sin instalar cookies de Google en su navegador.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: 'control',
          title: 'Cómo controlar las cookies',
          content: (
            <>
              <p>Puede controlar y/o eliminar cookies como desee. Para más información, visite <a href="https://www.aboutcookies.org" target="_blank" rel="noreferrer" className="text-[#6c63ff] hover:underline">aboutcookies.org</a>.</p>
              <p className="mt-2">Instrucciones para los principales navegadores:</p>
              <ul className="list-disc list-inside space-y-1 text-white/50">
                <li><a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noreferrer" className="text-[#6c63ff] hover:underline">Google Chrome</a></li>
                <li><a href="https://support.mozilla.org/es/kb/habilitar-y-deshabilitar-cookies" target="_blank" rel="noreferrer" className="text-[#6c63ff] hover:underline">Mozilla Firefox</a></li>
                <li><a href="https://support.microsoft.com/es-es/microsoft-edge" target="_blank" rel="noreferrer" className="text-[#6c63ff] hover:underline">Microsoft Edge</a></li>
                <li><a href="https://support.apple.com/es-mx/guide/safari/sfri11471/mac" target="_blank" rel="noreferrer" className="text-[#6c63ff] hover:underline">Safari</a></li>
              </ul>
              <p className="mt-2 text-amber-400/70 text-xs">
                ⚠️ Si deshabilita las cookies estrictamente necesarias (dev_session, sb-*), no podrá acceder a las áreas
                protegidas de la plataforma (Portal Dev, Panel Administrativo, Portal del Cliente).
              </p>
            </>
          ),
        },
        {
          id: 'consentimiento',
          title: 'Consentimiento',
          content: (
            <p>
              Las cookies estrictamente necesarias no requieren su consentimiento, ya que son indispensables para el
              funcionamiento del sitio. Al crear una cuenta o iniciar sesión, acepta el uso de dichas cookies.
              Para cualquier cookie no esencial que podamos agregar en el futuro, solicitaremos su consentimiento
              explícito mediante un banner en el sitio.
            </p>
          ),
        },
        {
          id: 'actualizaciones',
          title: 'Actualizaciones a esta política',
          content: (
            <p>
              Esta Política de Cookies puede actualizarse para reflejar cambios en nuestras prácticas o en la normativa
              aplicable. La fecha de última actualización siempre estará visible al inicio del documento.
              Le recomendamos revisarla periódicamente.
            </p>
          ),
        },
      ]}
    />
  )
}
