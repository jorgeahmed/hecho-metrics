import LegalPage from '@/components/legal/LegalPage'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Contrato de Prestación de Servicios para Freelancers — Echo Metrics',
  description: 'Términos y condiciones para desarrolladores y especialistas que colaboran con Echo Metrics como prestadores de servicios independientes.',
}

export default function TerminosDevPage() {
  return (
    <LegalPage
      title="Contrato de Prestación de Servicios"
      subtitle="Para desarrolladores y especialistas freelance que colaboran con Echo Metrics"
      lastUpdated="17 de mayo de 2026"
      sections={[
        {
          id: 'naturaleza',
          title: 'Naturaleza de la relación',
          content: (
            <>
              <p>
                El presente documento establece los términos bajo los cuales los desarrolladores, diseñadores y especialistas
                (en adelante "el Prestador") colaboran con Echo Metrics como <strong className="text-white/70">prestadores de
                servicios independientes</strong>.
              </p>
              <p className="text-amber-400/70 mt-2">
                ⚠️ Esta relación <strong>NO constituye una relación laboral</strong>. El Prestador no es empleado de Echo Metrics
                y, en consecuencia, no tiene derecho a prestaciones laborales (IMSS, INFONAVIT, vacaciones, aguinaldo, etc.).
                Cada parte es independiente en su gestión fiscal y administrativa.
              </p>
            </>
          ),
        },
        {
          id: 'objeto',
          title: 'Objeto del contrato',
          content: (
            <p>
              Echo Metrics contrata los servicios técnicos especializados del Prestador para ejecutar tareas específicas
              dentro de proyectos de clientes de Echo Metrics, incluyendo pero no limitado a: desarrollo web, optimización SEO,
              diseño, automatizaciones y consultoría técnica. Cada tarea tendrá su alcance, precio y plazo definidos antes
              del inicio del trabajo.
            </p>
          ),
        },
        {
          id: 'proceso-trabajo',
          title: 'Proceso de trabajo',
          content: (
            <ol className="list-decimal list-inside space-y-2 text-white/50">
              <li>Echo Metrics publica las tareas disponibles en el <strong className="text-white/70">grupo de Telegram</strong> de devs.</li>
              <li>El Prestador puede tomar una tarea presionando "✅ Aceptar tarea". La tarea se asigna en orden de disponibilidad.</li>
              <li>El Prestador ejecuta el trabajo y sube el entregable (link a Google Drive, GitHub, etc.) a través del Portal Dev.</li>
              <li>El equipo de Echo Metrics revisa el entregable.</li>
              <li>El cliente final del proyecto lo aprueba.</li>
              <li>El pago se procesa dentro de los 3 días hábiles siguientes a la aprobación del cliente.</li>
            </ol>
          ),
        },
        {
          id: 'remuneracion',
          title: 'Remuneración y forma de pago',
          content: (
            <>
              <ul className="list-disc list-inside space-y-1 text-white/50">
                <li>El monto de cada tarea se indica claramente antes de que el Prestador la acepte.</li>
                <li>Los pagos se realizan en <strong className="text-white/70">dólares estadounidenses (USD)</strong> mediante transferencia SPEI al tipo de cambio del día de la transferencia.</li>
                <li>El Prestador deberá tener registrada su <strong className="text-white/70">CLABE interbancaria</strong> en el Portal Dev para recibir pagos.</li>
                <li>El pago se efectúa <strong className="text-white/70">después de la aprobación del cliente final</strong> del proyecto, no al entregar el trabajo a Echo Metrics.</li>
                <li>Echo Metrics no pagará por trabajo que no cumpla las especificaciones acordadas tras 2 rondas de revisión.</li>
              </ul>
              <p className="mt-2 text-xs text-white/30">
                El modelo de pago refleja el flujo donde el cliente final paga a Echo Metrics antes de que Echo Metrics
                transfiera al Prestador.
              </p>
            </>
          ),
        },
        {
          id: 'suscripcion',
          title: 'Suscripción mensual del Prestador',
          content: (
            <>
              <p>
                Para acceder a las tareas de Echo Metrics, el Prestador paga una suscripción mensual que
                desbloquea proyectos simultáneos según su nivel de actividad:
              </p>
              <div className="overflow-x-auto mt-2">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-white/50 text-left py-2 pr-4">Plan</th>
                      <th className="text-white/50 text-left py-2 pr-4">Precio/mes</th>
                      <th className="text-white/50 text-left py-2 pr-4">Proyectos simultáneos</th>
                      <th className="text-white/50 text-left py-2">Requisito</th>
                    </tr>
                  </thead>
                  <tbody className="text-white/40">
                    <tr className="border-b border-white/5"><td className="py-2 pr-4">🚀 Starter</td><td className="py-2 pr-4">$29 USD</td><td className="py-2 pr-4">1</td><td className="py-2">Inicial</td></tr>
                    <tr className="border-b border-white/5"><td className="py-2 pr-4">⭐ Pro</td><td className="py-2 pr-4">$59 USD</td><td className="py-2 pr-4">3</td><td className="py-2">3+ proyectos/mes</td></tr>
                    <tr><td className="py-2 pr-4">🏆 Agency</td><td className="py-2 pr-4">$99 USD</td><td className="py-2 pr-4">Sin límite</td><td className="py-2">5+ proyectos/mes</td></tr>
                  </tbody>
                </table>
              </div>
              <p className="text-white/30 text-xs mt-2">
                La suscripción se descuenta al tomar el primer proyecto del mes. El nivel se determina por los proyectos
                completados el mes anterior.
              </p>
            </>
          ),
        },
        {
          id: 'documentacion-fiscal',
          title: 'Documentación fiscal requerida',
          content: (
            <>
              <p>Para recibir cualquier pago, el Prestador debe tener cargados en el Portal Dev los siguientes documentos:</p>
              <ul className="list-disc list-inside space-y-1 text-white/50">
                <li>Constancia de Situación Fiscal (SAT) — vigente</li>
                <li>Identificación oficial (INE o pasaporte vigente)</li>
                <li>Estado de cuenta bancario con CLABE interbancaria visible</li>
                <li>Contrato Echo Metrics firmado (este documento)</li>
              </ul>
              <p className="mt-2">
                El Prestador deberá emitir una <strong className="text-white/70">factura CFDI</strong> por cada pago recibido,
                con los siguientes requisitos:
              </p>
              <ul className="list-disc list-inside space-y-1 text-white/50">
                <li>RFC del emisor coincidente con el RFC registrado en el Portal Dev</li>
                <li>Monto exactamente igual al pago acordado para la tarea</li>
                <li>Concepto: "Servicios de desarrollo de software / consultoría digital"</li>
                <li>Régimen fiscal conforme a la Constancia SAT del Prestador</li>
              </ul>
              <p className="text-amber-400/70 text-xs mt-2">
                ⚠️ No se procesará ningún pago sin la factura correspondiente. Los pagos quedan en estado "pendiente"
                hasta que la factura sea validada por Echo Metrics.
              </p>
            </>
          ),
        },
        {
          id: 'obligaciones-prestador',
          title: 'Obligaciones del Prestador',
          content: (
            <ul className="list-disc list-inside space-y-1 text-white/50">
              <li>Ejecutar el trabajo con la calidad, plazos y especificaciones acordadas para cada tarea.</li>
              <li>Mantener absoluta <strong className="text-white/70">confidencialidad</strong> sobre los proyectos, datos de clientes y estrategias de Echo Metrics, durante y después de la relación.</li>
              <li>No contactar directamente a los clientes finales de Echo Metrics por canales propios, salvo autorización expresa.</li>
              <li>Notificar con al menos 48 horas de anticipación cualquier retraso en la entrega.</li>
              <li>Mantener actualizados sus datos fiscales y documentos en el Portal Dev.</li>
              <li>Emitir facturas CFDI válidas por cada pago recibido.</li>
              <li>Cumplir por cuenta propia sus obligaciones fiscales ante el SAT.</li>
              <li>No subcontratar el trabajo a terceros sin autorización previa y escrita de Echo Metrics.</li>
            </ul>
          ),
        },
        {
          id: 'propiedad-intelectual',
          title: 'Propiedad intelectual del trabajo entregado',
          content: (
            <>
              <p>
                Todo el trabajo producido por el Prestador para los proyectos de Echo Metrics constituye una
                <strong className="text-white/70"> obra por encargo</strong>. Los derechos patrimoniales sobre dicho trabajo
                son transferidos en su totalidad a Echo Metrics y/o al cliente final del proyecto, una vez que el pago
                al Prestador se haya efectuado íntegramente.
              </p>
              <p>
                El Prestador puede mencionar su participación en proyectos de Echo Metrics en su portafolio personal,
                siempre que:
              </p>
              <ul className="list-disc list-inside space-y-1 text-white/50">
                <li>No revele información confidencial del cliente</li>
                <li>Mencione que el proyecto fue ejecutado como colaboración con Echo Metrics</li>
                <li>Obtenga autorización previa de Echo Metrics</li>
              </ul>
            </>
          ),
        },
        {
          id: 'no-competencia',
          title: 'No captación de clientes',
          content: (
            <p>
              Durante la vigencia de este contrato y por un período de <strong className="text-white/70">12 meses</strong>{' '}
              posteriores a su terminación, el Prestador se compromete a no contactar ni prestar servicios directamente
              a los clientes finales que haya conocido a través de Echo Metrics, sin autorización previa por escrito.
              Esta restricción no aplica a clientes con quienes el Prestador ya tenía una relación comercial previa
              a su incorporación a Echo Metrics.
            </p>
          ),
        },
        {
          id: 'calidad',
          title: 'Estándares de calidad y revisiones',
          content: (
            <>
              <p>
                Echo Metrics se reserva el derecho de solicitar hasta <strong className="text-white/70">2 rondas de revisiones
                sin costo adicional</strong> cuando el entregable no cumpla las especificaciones acordadas.
              </p>
              <p>
                Si tras 2 rondas de revisión el trabajo sigue siendo insatisfactorio, Echo Metrics puede:
              </p>
              <ul className="list-disc list-inside space-y-1 text-white/50">
                <li>Pagar una porción del monto acordado proporcional al trabajo aceptable completado</li>
                <li>Reasignar la tarea a otro Prestador sin obligación de pago al Prestador original</li>
                <li>Suspender temporalmente el acceso a nuevas tareas</li>
              </ul>
            </>
          ),
        },
        {
          id: 'suspensión',
          title: 'Suspensión y terminación',
          content: (
            <>
              <p>Echo Metrics puede suspender o terminar el acceso del Prestador en los siguientes casos:</p>
              <ul className="list-disc list-inside space-y-1 text-white/50">
                <li>Incumplimiento reiterado de plazos o calidad de entregables</li>
                <li>Violación de las obligaciones de confidencialidad</li>
                <li>Contacto directo no autorizado con clientes de Echo Metrics</li>
                <li>Conducta inapropiada o deshonesta</li>
                <li>Falta de documentación fiscal vigente</li>
              </ul>
              <p className="mt-2">
                El Prestador puede dejar de colaborar en cualquier momento notificando a Echo Metrics. Las tareas
                en progreso deberán entregarse o transferirse adecuadamente.
              </p>
            </>
          ),
        },
        {
          id: 'responsabilidad-fiscal',
          title: 'Responsabilidad fiscal y laboral',
          content: (
            <p>
              El Prestador es <strong className="text-white/70">el único responsable</strong> de cumplir sus obligaciones
              fiscales ante el SAT y cualquier otra autoridad competente, incluyendo el pago de impuestos (ISR, IVA),
              declaraciones fiscales y contribuciones de seguridad social si aplica según su régimen. Echo Metrics no
              realizará retenciones a nombre del Prestador salvo que la ley mexicana lo requiera expresamente en
              función de la naturaleza del servicio. Al aceptar un pago, el Prestador confirma haber cumplido sus
              obligaciones fiscales correspondientes.
            </p>
          ),
        },
        {
          id: 'ley',
          title: 'Ley aplicable',
          content: (
            <p>
              Este contrato se rige por las leyes de los <strong className="text-white/70">Estados Unidos Mexicanos</strong>.
              Cualquier controversia se resolverá preferentemente mediante negociación directa. De no ser posible,
              se someterá a la jurisdicción de los tribunales de la Ciudad de México.
            </p>
          ),
        },
        {
          id: 'aceptacion-dev',
          title: 'Aceptación del contrato',
          content: (
            <p>
              Al registrarse como Prestador de servicios en la plataforma de Echo Metrics, cargar su documentación
              fiscal y tomar su primera tarea, el Prestador declara haber leído, comprendido y aceptado íntegramente
              los términos del presente contrato. Adicionalmente, deberá cargar este documento firmado
              (en formato PDF) en la sección <strong className="text-white/70">Documentos Fiscales</strong> de su Portal Dev
              como requisito para recibir pagos.
            </p>
          ),
        },
      ]}
    />
  )
}
