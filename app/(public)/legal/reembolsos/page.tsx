import LegalPage from '@/components/legal/LegalPage'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Política de Reembolsos — Echo Metrics',
  description: 'Condiciones para cancelaciones y reembolsos de servicios de Echo Metrics.',
}

export default function ReembolsosPage() {
  return (
    <LegalPage
      title="Política de Reembolsos y Cancelaciones"
      lastUpdated="17 de mayo de 2026"
      sections={[
        {
          id: 'principio',
          title: 'Principio general',
          content: (
            <p>
              En Echo Metrics queremos que cada cliente esté completamente satisfecho con nuestro trabajo.
              Si por alguna razón no cumplimos con lo acordado, nos comprometemos a corregirlo o a procesar
              un reembolso justo según las condiciones descritas en esta política. Los reembolsos se procesan
              a través de <strong className="text-white/70">Stripe</strong> y el plazo de acreditación depende
              de su banco (generalmente 5–10 días hábiles).
            </p>
          ),
        },
        {
          id: 'antes-inicio',
          title: 'Cancelación antes del inicio del trabajo',
          content: (
            <>
              <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-4">
                <p className="text-green-400 font-medium text-sm mb-1">✅ Reembolso completo (100%)</p>
                <p className="text-white/50 text-xs">
                  Si cancela dentro de las <strong className="text-white/70">48 horas</strong> siguientes a la
                  realización del pago y el trabajo no ha comenzado, se realizará un reembolso completo del
                  monto pagado, descontando únicamente las comisiones de procesamiento de Stripe
                  (aproximadamente 2.9% + $0.30 USD), que no son recuperables por Echo Metrics.
                </p>
              </div>
              <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 mt-3">
                <p className="text-amber-400 font-medium text-sm mb-1">⚠️ Reembolso parcial (50%)</p>
                <p className="text-white/50 text-xs">
                  Si cancela <strong className="text-white/70">después de 48 horas</strong> pero antes de que
                  el trabajo haya iniciado formalmente (sin asignación de tareas), se reembolsará el 50% del monto
                  para cubrir los costos administrativos y de coordinación incurridos.
                </p>
              </div>
            </>
          ),
        },
        {
          id: 'en-progreso',
          title: 'Cancelación con trabajo en progreso',
          content: (
            <>
              <p>Si el trabajo ya ha comenzado (tareas asignadas o en ejecución):</p>
              <div className="space-y-3 mt-2">
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                  <p className="text-amber-400 font-medium text-sm mb-1">⚠️ Reembolso proporcional</p>
                  <p className="text-white/50 text-xs">
                    Se reembolsará el porcentaje del servicio <strong className="text-white/70">no ejecutado</strong>,
                    determinado por el equipo de Echo Metrics en función del avance real del trabajo.
                    El trabajo ya completado o en revisión no es reembolsable.
                  </p>
                </div>
                <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
                  <p className="text-red-400 font-medium text-sm mb-1">❌ Sin reembolso</p>
                  <p className="text-white/50 text-xs">
                    No procede reembolso para trabajos que hayan sido <strong className="text-white/70">aprobados por el cliente</strong>{' '}
                    en el Portal del Cliente, o para servicios ya entregados y con acceso otorgado
                    (ejemplo: credenciales de Google Business Profile configurado).
                  </p>
                </div>
              </div>
            </>
          ),
        },
        {
          id: 'retainer',
          title: 'Cancelación de servicios recurrentes (retainer)',
          content: (
            <>
              <ul className="list-disc list-inside space-y-1 text-white/50">
                <li>Puede cancelar un servicio de retainer en cualquier momento con <strong className="text-white/70">30 días de anticipación</strong> al siguiente período de facturación.</li>
                <li>Los pagos ya procesados del período actual <strong className="text-white/70">no son reembolsables</strong> ya que los recursos están comprometidos para ese mes.</li>
                <li>Si Echo Metrics incumple con la entrega del servicio mensual acordado, el Cliente tiene derecho a reembolso proporcional al trabajo no realizado o a una extensión del servicio sin costo adicional.</li>
              </ul>
            </>
          ),
        },
        {
          id: 'calidad',
          title: 'Reembolso por insatisfacción o incumplimiento',
          content: (
            <>
              <p>
                Si Echo Metrics no entrega el trabajo según las especificaciones acordadas, el Cliente puede:
              </p>
              <ol className="list-decimal list-inside space-y-1 text-white/50 mt-2">
                <li>Solicitar hasta <strong className="text-white/70">2 rondas de correcciones sin costo</strong> dentro de los 7 días naturales posteriores a la entrega.</li>
                <li>Si tras las correcciones el trabajo sigue siendo insatisfactorio conforme a los criterios objetivos de las especificaciones originales, solicitar reembolso parcial o total según la evaluación conjunta.</li>
              </ol>
              <p className="mt-2 text-white/40 text-xs">
                Las correcciones fuera de las especificaciones originales (cambios de alcance, nuevas funcionalidades)
                no aplican para reembolso y se cotizan por separado.
              </p>
            </>
          ),
        },
        {
          id: 'proceso-solicitud',
          title: 'Cómo solicitar un reembolso',
          content: (
            <ol className="list-decimal list-inside space-y-2 text-white/50">
              <li>Envíe un correo a <a href="mailto:ventas@echometrics.com" className="text-[#6c63ff] hover:underline">ventas@echometrics.com</a> con asunto <strong className="text-white/70">"SOLICITUD DE REEMBOLSO"</strong>.</li>
              <li>Incluya: nombre, correo con el que realizó el pago, fecha del pago, ID de transacción de Stripe (si lo tiene) y motivo de la solicitud.</li>
              <li>Recibirá respuesta en un plazo de <strong className="text-white/70">3 días hábiles</strong>.</li>
              <li>Si procede el reembolso, se procesará en Stripe en un plazo de <strong className="text-white/70">5 días hábiles</strong>. El tiempo de acreditación en su cuenta depende de su banco (5–10 días adicionales).</li>
            </ol>
          ),
        },
        {
          id: 'excepciones',
          title: 'Excepciones y casos especiales',
          content: (
            <ul className="list-disc list-inside space-y-1 text-white/50">
              <li>Las auditorías SEO gratuitas no tienen costo, por lo que no aplica política de reembolso.</li>
              <li>Los descuentos y promociones aplicados al momento del pago no son reembolsables en efectivo; se pueden aplicar como crédito para futuros servicios.</li>
              <li>En caso de disputa de cargo con su banco (chargeback), Echo Metrics proporcionará toda la documentación necesaria para demostrar la prestación del servicio.</li>
              <li>Los reembolsos por fraude confirmado o error de cargo duplicado se procesan inmediatamente sin requisitos adicionales.</li>
            </ul>
          ),
        },
        {
          id: 'contacto',
          title: 'Contacto para dudas',
          content: (
            <p>
              Para cualquier duda sobre esta política, contáctenos en{' '}
              <a href="mailto:ventas@echometrics.com" className="text-[#6c63ff] hover:underline">ventas@echometrics.com</a>.
              Nuestro equipo responde en un plazo de 24 horas en días hábiles.
            </p>
          ),
        },
      ]}
    />
  )
}
