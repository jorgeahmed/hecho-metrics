import LegalPage from '@/components/legal/LegalPage'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Términos y Condiciones — Echo Metrics',
  description: 'Términos y condiciones de uso de los servicios de Echo Metrics.',
}

export default function TerminosPage() {
  return (
    <LegalPage
      title="Términos y Condiciones de Uso"
      subtitle="Servicios de marketing digital, SEO y desarrollo web"
      lastUpdated="17 de mayo de 2026"
      sections={[
        {
          id: 'definiciones',
          title: 'Definiciones',
          content: (
            <ul className="list-disc list-inside space-y-1 text-white/50">
              <li><strong className="text-white/70">"Echo Metrics"</strong>: La empresa proveedora de los servicios.</li>
              <li><strong className="text-white/70">"Cliente"</strong>: La persona física o moral que contrata los servicios.</li>
              <li><strong className="text-white/70">"Plataforma"</strong>: El sitio web echometrics.com y sus subdominios.</li>
              <li><strong className="text-white/70">"Servicios"</strong>: Auditoría SEO, optimización web, desarrollo web, SEO local y servicios relacionados.</li>
              <li><strong className="text-white/70">"Portal del Cliente"</strong>: Área privada donde el Cliente revisa el avance y aprueba entregables.</li>
              <li><strong className="text-white/70">"Contrato"</strong>: El acuerdo específico de servicios aceptado por el Cliente al realizar el pago.</li>
            </ul>
          ),
        },
        {
          id: 'aceptacion',
          title: 'Aceptación de los términos',
          content: (
            <p>
              Al utilizar la Plataforma, solicitar una auditoría gratuita, o contratar cualquier servicio de Echo Metrics,
              usted declara haber leído, entendido y aceptado en su totalidad los presentes Términos y Condiciones,
              así como el <a href="/legal/privacidad" className="text-[#6c63ff] hover:underline">Aviso de Privacidad</a> y la{' '}
              <a href="/legal/cookies" className="text-[#6c63ff] hover:underline">Política de Cookies</a>. Si no está de acuerdo
              con alguno de estos términos, deberá abstenerse de usar nuestros servicios.
            </p>
          ),
        },
        {
          id: 'servicios',
          title: 'Descripción de los servicios',
          content: (
            <>
              <p>Echo Metrics ofrece los siguientes servicios:</p>
              <ul className="list-disc list-inside space-y-1 text-white/50 mt-2">
                <li><strong className="text-white/70">Auditoría SEO Gratuita:</strong> Análisis automático de rendimiento web mediante Google PageSpeed Insights. Es informativa y no constituye una garantía de resultados.</li>
                <li><strong className="text-white/70">Optimización de carga (Speed Boost):</strong> Mejoras técnicas para reducir el tiempo de carga del sitio.</li>
                <li><strong className="text-white/70">Corrección On-Page:</strong> Optimización de etiquetas, meta descripciones y estructura de encabezados.</li>
                <li><strong className="text-white/70">SEO Local:</strong> Configuración y optimización de Google Business Profile.</li>
                <li><strong className="text-white/70">Desarrollo Web:</strong> Creación y modificación de sitios web.</li>
                <li><strong className="text-white/70">Servicios recurrentes (retainer):</strong> Mantenimiento mensual de SEO y contenido.</li>
              </ul>
              <p className="mt-2 text-white/40 text-xs">
                Los precios, alcances y entregables específicos de cada servicio se especifican en la propuesta aceptada por el Cliente.
              </p>
            </>
          ),
        },
        {
          id: 'proceso',
          title: 'Proceso de contratación y entrega',
          content: (
            <>
              <ol className="list-decimal list-inside space-y-2 text-white/50">
                <li><strong className="text-white/70">Propuesta:</strong> Echo Metrics genera una propuesta de servicios basada en la auditoría o en una consulta directa.</li>
                <li><strong className="text-white/70">Pago:</strong> El Cliente realiza el pago mediante el link de Stripe proporcionado. El pago activa automáticamente el proyecto.</li>
                <li><strong className="text-white/70">Ejecución:</strong> Echo Metrics asigna el trabajo a un especialista calificado y ejecuta las mejoras en los plazos acordados.</li>
                <li><strong className="text-white/70">Entregable:</strong> Se notifica al Cliente vía Telegram o correo cuando el trabajo está listo para revisión.</li>
                <li><strong className="text-white/70">Aprobación:</strong> El Cliente revisa y aprueba el entregable desde el Portal del Cliente. La aprobación es necesaria para cerrar el proyecto.</li>
                <li><strong className="text-white/70">Cierre:</strong> Tras la aprobación, el proyecto se marca como completado y se emite el comprobante correspondiente.</li>
              </ol>
            </>
          ),
        },
        {
          id: 'obligaciones-cliente',
          title: 'Obligaciones del Cliente',
          content: (
            <ul className="list-disc list-inside space-y-1 text-white/50">
              <li>Proporcionar accesos (hosting, CMS, Google Analytics) necesarios para ejecutar los servicios en tiempo y forma.</li>
              <li>Revisar y aprobar o rechazar los entregables en un plazo máximo de <strong className="text-white/70">5 días hábiles</strong> desde su notificación.</li>
              <li>La falta de respuesta en 5 días hábiles se interpretará como aprobación tácita del entregable.</li>
              <li>Informar cualquier cambio en el sitio web que pudiera afectar el trabajo en progreso.</li>
              <li>No utilizar los reportes de auditoría para fines ilegales, difamatorios o que violen derechos de terceros.</li>
              <li>Pagar los servicios en los plazos establecidos.</li>
            </ul>
          ),
        },
        {
          id: 'obligaciones-echometrics',
          title: 'Obligaciones de Echo Metrics',
          content: (
            <ul className="list-disc list-inside space-y-1 text-white/50">
              <li>Ejecutar los servicios contratados con profesionalismo y en los plazos acordados.</li>
              <li>Mantener confidencialidad sobre los datos, credenciales y estrategias del Cliente.</li>
              <li>Notificar al Cliente sobre cualquier retraso o imprevisto con al menos 48 horas de anticipación.</li>
              <li>Devolver o destruir las credenciales de acceso proporcionadas por el Cliente una vez finalizado el proyecto.</li>
              <li>Emitir los comprobantes fiscales correspondientes cuando aplique.</li>
            </ul>
          ),
        },
        {
          id: 'pagos',
          title: 'Pagos, precios y facturación',
          content: (
            <>
              <ul className="list-disc list-inside space-y-1 text-white/50">
                <li>Todos los precios están expresados en dólares estadounidenses (USD) salvo indicación contraria.</li>
                <li>Los pagos se procesan mediante <strong className="text-white/70">Stripe</strong>, plataforma segura de pago internacional.</li>
                <li>Aceptamos tarjetas de crédito y débito Visa, Mastercard y American Express.</li>
                <li>Los servicios de pago único deben pagarse al 100% antes del inicio del proyecto.</li>
                <li>Los servicios recurrentes (retainer) se cobran mensualmente de forma anticipada.</li>
                <li>Para solicitar factura fiscal (CFDI), proporcione sus datos fiscales completos antes de realizar el pago.</li>
                <li>Echo Metrics se reserva el derecho de modificar precios con 30 días de anticipación para servicios nuevos.</li>
              </ul>
              <p className="mt-2">
                Para la política de reembolsos, consulte nuestra{' '}
                <a href="/legal/reembolsos" className="text-[#6c63ff] hover:underline">Política de Reembolsos</a>.
              </p>
            </>
          ),
        },
        {
          id: 'propiedad-intelectual',
          title: 'Propiedad intelectual',
          content: (
            <>
              <p>
                <strong className="text-white/70">Propiedad del Cliente:</strong> Todo el trabajo entregado y pagado en su totalidad
                (código, contenido, diseños) será propiedad del Cliente una vez completado el pago.
              </p>
              <p>
                <strong className="text-white/70">Propiedad de Echo Metrics:</strong> Los metodologías, procesos, herramientas
                internas, plantillas base y el código propietario de la plataforma de auditoría son y seguirán siendo propiedad
                exclusiva de Echo Metrics.
              </p>
              <p>
                <strong className="text-white/70">Portafolio:</strong> Echo Metrics se reserva el derecho de mencionar al Cliente
                como caso de éxito y mostrar métricas de mejora en su portafolio, siempre de forma anónima (sin revelar el
                nombre del negocio) salvo que el Cliente otorgue autorización expresa por escrito.
              </p>
            </>
          ),
        },
        {
          id: 'garantias',
          title: 'Garantías y limitación de resultados',
          content: (
            <>
              <p className="text-amber-400/70">
                ⚠️ Echo Metrics no garantiza posiciones específicas en motores de búsqueda ni incrementos porcentuales
                exactos de tráfico, dado que los algoritmos de Google son externos a nuestro control.
              </p>
              <p className="mt-2">
                Sí garantizamos la correcta ejecución técnica del trabajo contratado conforme a las mejores prácticas
                actuales de la industria. Si un entregable no cumple las especificaciones acordadas, realizaremos las
                correcciones sin costo adicional dentro de los <strong className="text-white/70">7 días naturales</strong>{' '}
                posteriores a la entrega.
              </p>
              <p>
                Esta garantía no aplica si el Cliente o terceros modifican el sitio web después de la entrega.
              </p>
            </>
          ),
        },
        {
          id: 'responsabilidad',
          title: 'Limitación de responsabilidad',
          content: (
            <>
              <p>En ningún caso Echo Metrics será responsable por:</p>
              <ul className="list-disc list-inside space-y-1 text-white/50">
                <li>Daños indirectos, incidentales, consecuentes o lucro cesante</li>
                <li>Cambios en los algoritmos de Google u otros motores de búsqueda que afecten los resultados</li>
                <li>Interrupciones del servicio causadas por fuerza mayor, fallas de proveedores externos (hosting, DNS) o ataques cibernéticos</li>
                <li>Pérdida de datos causada por el propio Cliente o su proveedor de hosting</li>
                <li>Resultados de campañas pagadas (Google Ads, Meta Ads) cuando sean gestionadas por el Cliente</li>
              </ul>
              <p className="mt-2">
                La responsabilidad máxima total de Echo Metrics en cualquier caso no excederá el monto pagado
                por el servicio específico que originó el reclamo.
              </p>
            </>
          ),
        },
        {
          id: 'confidencialidad',
          title: 'Confidencialidad',
          content: (
            <p>
              Ambas partes se comprometen a mantener confidencialidad sobre la información, estrategias y datos
              del negocio que se compartan durante la relación comercial. Esta obligación de confidencialidad
              subsistirá durante 3 años posteriores a la terminación del contrato. Se exceptúa la información
              que sea de dominio público o que deba divulgarse por mandato legal.
            </p>
          ),
        },
        {
          id: 'terminacion',
          title: 'Terminación del contrato',
          content: (
            <>
              <p><strong className="text-white/70">Por parte del Cliente:</strong></p>
              <ul className="list-disc list-inside space-y-1 text-white/50 mb-3">
                <li>Servicios de pago único: puede cancelarse antes del inicio, sujeto a la Política de Reembolsos.</li>
                <li>Servicios recurrentes (retainer): puede cancelarse con <strong className="text-white/70">30 días de anticipación</strong> al siguiente período de facturación.</li>
              </ul>
              <p><strong className="text-white/70">Por parte de Echo Metrics:</strong></p>
              <ul className="list-disc list-inside space-y-1 text-white/50">
                <li>Podemos suspender o terminar los servicios inmediatamente si el Cliente incumple estos Términos.</li>
                <li>En caso de terminación por causa imputable a Echo Metrics, se reembolsará la parte proporcional no ejecutada.</li>
              </ul>
            </>
          ),
        },
        {
          id: 'ley-aplicable',
          title: 'Ley aplicable y jurisdicción',
          content: (
            <p>
              Los presentes Términos y Condiciones se rigen por las leyes de los <strong className="text-white/70">Estados Unidos Mexicanos</strong>.
              Para cualquier controversia que no pueda resolverse de manera amigable, las partes se someten a la
              jurisdicción de los tribunales competentes de la <strong className="text-white/70">Ciudad de México</strong>,
              renunciando a cualquier otro fuero que pudiera corresponderles por razón de su domicilio presente o futuro.
            </p>
          ),
        },
        {
          id: 'contacto',
          title: 'Contacto',
          content: (
            <p>
              Para cualquier duda, aclaración o reclamo relacionado con estos Términos y Condiciones, puede contactarnos en{' '}
              <a href="mailto:ventas@echometrics.com" className="text-[#6c63ff] hover:underline">ventas@echometrics.com</a>{' '}
              o mediante nuestro bot de Telegram{' '}
              <a href="https://t.me/EchoMx_Bot" className="text-[#6c63ff] hover:underline">@EchoMx_Bot</a>.
            </p>
          ),
        },
      ]}
    />
  )
}
