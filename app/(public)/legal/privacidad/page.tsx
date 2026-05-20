import LegalPage from '@/components/legal/LegalPage'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Aviso de Privacidad — Echo Metrics',
  description: 'Conoce cómo Echo Metrics recopila, usa y protege tus datos personales conforme a la LFPDPPP.',
}

const UPDATED = '17 de mayo de 2026'
const EMAIL   = 'privacidad@echometrics.com'
const COMPANY = 'Echo Metrics'

export default function PrivacidadPage() {
  return (
    <LegalPage
      title="Aviso de Privacidad"
      subtitle="Conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP)"
      lastUpdated={UPDATED}
      sections={[
        {
          id: 'responsable',
          title: 'Identidad y domicilio del Responsable',
          content: (
            <>
              <p>
                <strong className="text-white">Echo Metrics</strong> (en adelante "Echo Metrics", "nosotros" o "el Responsable"),
                con domicilio en Ciudad de México, México, es el responsable del tratamiento de sus datos personales.
              </p>
              <p>Para cualquier consulta relacionada con este Aviso de Privacidad, puede contactarnos en:</p>
              <ul className="list-disc list-inside space-y-1 text-white/50">
                <li>Correo electrónico: <a href={`mailto:${EMAIL}`} className="text-[#6c63ff] hover:underline">{EMAIL}</a></li>
                <li>Telegram: <a href="https://t.me/EchoMx_Bot" className="text-[#6c63ff] hover:underline">@EchoMx_Bot</a></li>
              </ul>
            </>
          ),
        },
        {
          id: 'datos-recabados',
          title: 'Datos personales que recabamos',
          content: (
            <>
              <p>Dependiendo de la relación que tenga con Echo Metrics, recabamos las siguientes categorías de datos:</p>

              <p className="text-white/80 font-medium mt-4">A. Clientes y prospectos:</p>
              <ul className="list-disc list-inside space-y-1 text-white/50">
                <li>Nombre completo y nombre de empresa</li>
                <li>Correo electrónico y teléfono</li>
                <li>URL del sitio web</li>
                <li>Datos de pago procesados por Stripe (no almacenamos datos de tarjetas directamente)</li>
                <li>Identificador de chat de Telegram (si decide vincularlo)</li>
                <li>Información sobre el rendimiento de su sitio web (Google PageSpeed)</li>
              </ul>

              <p className="text-white/80 font-medium mt-4">B. Desarrolladores / Freelancers:</p>
              <ul className="list-disc list-inside space-y-1 text-white/50">
                <li>Nombre completo, correo electrónico y teléfono</li>
                <li>RFC y razón social (datos fiscales)</li>
                <li>CLABE interbancaria y datos bancarios</li>
                <li>Identificación oficial (INE / Pasaporte)</li>
                <li>Comprobante de domicilio</li>
                <li>Constancia de Situación Fiscal (SAT)</li>
                <li>Identificador de chat de Telegram</li>
                <li>Perfil público de GitHub / GitLab (datos públicos únicamente)</li>
                <li>Portafolio y proyectos profesionales</li>
              </ul>

              <p className="mt-3">
                <strong className="text-white">Datos sensibles:</strong> Los documentos de identificación oficial (INE/Pasaporte)
                y los datos fiscales (RFC, CLABE) son considerados datos personales con protección especial y serán
                tratados con estrictas medidas de seguridad.
              </p>
            </>
          ),
        },
        {
          id: 'finalidades',
          title: 'Finalidades del tratamiento',
          content: (
            <>
              <p className="text-white/80 font-medium">Finalidades primarias (necesarias para la relación):</p>
              <ul className="list-disc list-inside space-y-1 text-white/50">
                <li>Proveer los servicios de marketing digital, SEO y desarrollo web contratados</li>
                <li>Generar y enviar reportes de auditoría SEO</li>
                <li>Procesar pagos y emitir comprobantes</li>
                <li>Verificar la identidad y cumplimiento fiscal de freelancers</li>
                <li>Gestionar proyectos y tareas en nuestra plataforma interna</li>
                <li>Comunicarnos contigo sobre el estado de tu proyecto</li>
                <li>Cumplir obligaciones legales y fiscales</li>
              </ul>

              <p className="text-white/80 font-medium mt-4">Finalidades secundarias (opcionales, puede oponerse):</p>
              <ul className="list-disc list-inside space-y-1 text-white/50">
                <li>Envío de información sobre nuevos servicios y promociones</li>
                <li>Publicación de casos de éxito y testimonios (con su consentimiento expreso)</li>
                <li>Mostrar el perfil del desarrollador en nuestro directorio público</li>
                <li>Análisis estadístico para mejorar nuestros servicios</li>
              </ul>

              <p className="mt-3 text-white/40">
                Para oponerse al tratamiento con fines secundarios, escriba a {EMAIL} indicando "OPOSICIÓN FINALIDADES SECUNDARIAS".
              </p>
            </>
          ),
        },
        {
          id: 'transferencias',
          title: 'Transferencias de datos',
          content: (
            <>
              <p>Sus datos personales podrán ser transferidos y tratados por las siguientes categorías de terceros:</p>

              <div className="overflow-x-auto">
                <table className="w-full text-xs mt-2 border-collapse">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-white/50 text-left py-2 pr-4">Tercero</th>
                      <th className="text-white/50 text-left py-2 pr-4">Finalidad</th>
                      <th className="text-white/50 text-left py-2">Consentimiento</th>
                    </tr>
                  </thead>
                  <tbody className="text-white/40">
                    {[
                      ['Stripe Inc. (EE.UU.)', 'Procesamiento de pagos con tarjeta', 'Necesario para el servicio'],
                      ['Supabase Inc. (EE.UU.)', 'Almacenamiento de datos y archivos', 'Necesario para el servicio'],
                      ['Google LLC (EE.UU.)', 'Análisis SEO vía PageSpeed API', 'Necesario para el servicio'],
                      ['Telegram Messenger (EE.UU.)', 'Comunicación sobre proyectos', 'A solicitud del usuario'],
                      ['Vercel Inc. (EE.UU.)', 'Hospedaje de la plataforma web', 'Necesario para el servicio'],
                      ['Autoridades fiscales y judiciales', 'Cumplimiento de obligaciones legales', 'Obligación legal'],
                    ].map(([t, f, c]) => (
                      <tr key={t} className="border-b border-white/5">
                        <td className="py-2 pr-4">{t}</td>
                        <td className="py-2 pr-4">{f}</td>
                        <td className="py-2">{c}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mt-3">
                Las transferencias internacionales a proveedores en EE.UU. se realizan bajo los mecanismos de adecuación
                y cláusulas contractuales pertinentes. Stripe y Google se encuentran certificados bajo marcos de protección
                de datos reconocidos internacionalmente.
              </p>
            </>
          ),
        },
        {
          id: 'arco',
          title: 'Derechos ARCO y cómo ejercerlos',
          content: (
            <>
              <p>Usted tiene derecho a:</p>
              <ul className="list-disc list-inside space-y-1 text-white/50">
                <li><strong className="text-white/70">Acceso:</strong> Conocer qué datos personales tenemos de usted</li>
                <li><strong className="text-white/70">Rectificación:</strong> Corregir datos inexactos o incompletos</li>
                <li><strong className="text-white/70">Cancelación:</strong> Solicitar la eliminación de sus datos</li>
                <li><strong className="text-white/70">Oposición:</strong> Oponerse al tratamiento de sus datos para fines específicos</li>
              </ul>

              <p className="mt-3 text-white/80 font-medium">Procedimiento:</p>
              <ol className="list-decimal list-inside space-y-1 text-white/50">
                <li>Envíe un correo a <a href={`mailto:${EMAIL}`} className="text-[#6c63ff]">{EMAIL}</a> con asunto "SOLICITUD ARCO"</li>
                <li>Incluya: nombre completo, descripción de la solicitud, copia de identificación oficial</li>
                <li>Recibirá acuse de recibo en un plazo de 5 días hábiles</li>
                <li>Daremos respuesta en un máximo de 20 días hábiles</li>
              </ol>

              <p className="mt-3">
                Si consideramos procedente su solicitud, la haremos efectiva en un plazo de 15 días hábiles adicionales.
                En caso de inconformidad con nuestra respuesta, puede acudir al INAI (Instituto Nacional de Transparencia,
                Acceso a la Información y Protección de Datos Personales) en <a href="https://www.inai.org.mx" target="_blank" rel="noreferrer" className="text-[#6c63ff] hover:underline">www.inai.org.mx</a>.
              </p>
            </>
          ),
        },
        {
          id: 'revocacion',
          title: 'Revocación del consentimiento',
          content: (
            <>
              <p>
                En cualquier momento puede revocar el consentimiento que nos haya otorgado para el tratamiento de sus
                datos personales, siempre que dicho tratamiento no sea necesario para el cumplimiento de una obligación
                legal o del contrato de servicios vigente.
              </p>
              <p>
                Para revocar su consentimiento, envíe un correo a <a href={`mailto:${EMAIL}`} className="text-[#6c63ff]">{EMAIL}</a>{' '}
                con asunto "REVOCACIÓN DE CONSENTIMIENTO". Procesaremos su solicitud en un plazo de 20 días hábiles.
              </p>
              <p className="text-amber-400/70 text-xs mt-2">
                ⚠️ Tenga en cuenta que revocar su consentimiento puede impedir la prestación de ciertos servicios
                que dependen del tratamiento de sus datos.
              </p>
            </>
          ),
        },
        {
          id: 'retencion',
          title: 'Plazos de conservación',
          content: (
            <ul className="list-disc list-inside space-y-1 text-white/50">
              <li>Datos de clientes activos: durante la vigencia de la relación comercial + 5 años (obligaciones fiscales)</li>
              <li>Documentos fiscales de freelancers: 5 años contados desde la última operación</li>
              <li>Datos de contacto de prospectos sin conversión: 2 años desde el último contacto</li>
              <li>Registros de auditorías SEO: 3 años</li>
              <li>Documentos de identidad (INE/Pasaporte): 1 año tras finalizar la relación laboral</li>
              <li>Logs de acceso a la plataforma: 90 días</li>
            </ul>
          ),
        },
        {
          id: 'seguridad',
          title: 'Medidas de seguridad',
          content: (
            <>
              <p>Echo Metrics implementa las siguientes medidas técnicas y administrativas para proteger sus datos:</p>
              <ul className="list-disc list-inside space-y-1 text-white/50">
                <li>Cifrado AES-256-GCM para credenciales y documentos sensibles en reposo</li>
                <li>Transmisión de datos mediante TLS 1.3 (HTTPS obligatorio)</li>
                <li>Autenticación mediante tokens de un solo uso con expiración de 15 minutos</li>
                <li>Almacenamiento de archivos en buckets privados con acceso mediante URLs firmadas de duración limitada</li>
                <li>Acceso al panel administrativo restringido mediante Supabase Auth</li>
                <li>Registros de auditoría de todas las operaciones de pago</li>
                <li>Revisión periódica de accesos y permisos</li>
              </ul>
              <p className="mt-2">
                En caso de una brecha de seguridad que afecte sus datos, le notificaremos en un plazo de 72 horas
                conforme a lo establecido por el INAI.
              </p>
            </>
          ),
        },
        {
          id: 'cookies',
          title: 'Uso de cookies y tecnologías similares',
          content: (
            <p>
              Nuestra plataforma utiliza cookies para mantener sesiones de usuario y mejorar la experiencia.
              Para más información, consulte nuestra{' '}
              <a href="/legal/cookies" className="text-[#6c63ff] hover:underline">Política de Cookies</a>.
            </p>
          ),
        },
        {
          id: 'menores',
          title: 'Datos de menores de edad',
          content: (
            <p>
              Nuestros servicios están dirigidos exclusivamente a personas mayores de 18 años. No recabamos
              intencionalmente datos personales de menores de edad. Si tiene conocimiento de que un menor ha
              proporcionado datos personales sin supervisión parental, contáctenos en {EMAIL} para proceder
              con su eliminación inmediata.
            </p>
          ),
        },
        {
          id: 'modificaciones',
          title: 'Cambios a este Aviso de Privacidad',
          content: (
            <p>
              Echo Metrics se reserva el derecho de modificar este Aviso de Privacidad en cualquier momento.
              Las modificaciones se publicarán en <strong className="text-white/70">echometrics.com/legal/privacidad</strong>{' '}
              con al menos 30 días de anticipación para cambios sustanciales que requieran su consentimiento.
              Para cambios menores, la notificación se realizará mediante publicación en la plataforma o correo
              electrónico. Le recomendamos revisar periódicamente este documento.
            </p>
          ),
        },
      ]}
    />
  )
}
