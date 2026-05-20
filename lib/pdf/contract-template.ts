// ============================================================
// ECHO METRICS — Contract Template Generator
// Genera HTML del contrato, se convierte a PDF en el API route
// ============================================================

import { ContractData } from '@/types'

export function buildContractHTML(data: ContractData): string {
  const { client, services, deal, total_usd, payment_terms, start_date, issued_by, issued_date } = data

  const serviceRows = services.map(s => `
    <tr>
      <td class="service-name">${s.service?.name_es ?? ''}</td>
      <td class="service-billing">${s.service?.billing === 'monthly_retainer' ? 'Mensual' : 'Único'}</td>
      <td class="service-qty">${s.quantity}</td>
      <td class="service-price">$${(s.price_usd * s.quantity).toLocaleString('en-US', { minimumFractionDigits: 2 })} USD</td>
    </tr>
  `).join('')

  const hasRetainer = services.some(s => s.service?.billing === 'monthly_retainer')
  const hasOneTime = services.some(s => s.service?.billing === 'one_time')

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #1a1a2e; font-size: 11pt; line-height: 1.6; padding: 40px; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #6c63ff; padding-bottom: 20px; margin-bottom: 30px; }
  .logo { font-size: 22pt; font-weight: 800; color: #6c63ff; letter-spacing: -1px; }
  .logo span { color: #1a1a2e; }
  .contract-meta { text-align: right; font-size: 9pt; color: #666; }
  .contract-meta strong { display: block; font-size: 13pt; color: #1a1a2e; margin-bottom: 4px; }
  h2 { font-size: 13pt; color: #6c63ff; margin: 24px 0 10px; text-transform: uppercase; letter-spacing: 0.5px; border-left: 4px solid #6c63ff; padding-left: 10px; }
  .parties { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
  .party-box { background: #f8f8ff; border: 1px solid #e0e0f0; border-radius: 8px; padding: 16px; }
  .party-box h3 { font-size: 9pt; text-transform: uppercase; color: #6c63ff; margin-bottom: 8px; }
  .party-box p { font-size: 10pt; margin: 2px 0; }
  table.services { width: 100%; border-collapse: collapse; margin: 12px 0; }
  table.services th { background: #6c63ff; color: white; padding: 10px 12px; text-align: left; font-size: 9pt; }
  table.services td { padding: 10px 12px; border-bottom: 1px solid #eee; font-size: 10pt; }
  table.services tr:last-child td { border-bottom: none; }
  .total-row { background: #f0eeff; font-weight: 700; font-size: 12pt; }
  .total-row td { padding: 14px 12px; border-top: 2px solid #6c63ff; }
  .clause { margin: 10px 0; font-size: 10pt; }
  .clause strong { display: block; margin-bottom: 4px; }
  .signature-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-top: 60px; }
  .signature-block { border-top: 1px solid #333; padding-top: 8px; font-size: 9pt; color: #555; }
  .signature-block strong { display: block; color: #1a1a2e; font-size: 10pt; }
  .footer { margin-top: 40px; text-align: center; font-size: 8pt; color: #999; border-top: 1px solid #eee; padding-top: 16px; }
  .badge { display: inline-block; background: #e8e5ff; color: #6c63ff; padding: 2px 8px; border-radius: 4px; font-size: 8pt; font-weight: 700; }
</style>
</head>
<body>

<div class="header">
  <div>
    <div class="logo">Echo<span>Metrics</span></div>
    <div style="font-size:9pt;color:#666;margin-top:4px;">Agencia de Marketing Digital & Tecnología</div>
  </div>
  <div class="contract-meta">
    <strong>CONTRATO DE SERVICIOS</strong>
    No. ${deal.id.slice(0, 8).toUpperCase()}<br>
    Fecha: ${issued_date}<br>
    Vigencia desde: ${start_date}
  </div>
</div>

<h2>1. Partes del Contrato</h2>
<div class="parties">
  <div class="party-box">
    <h3>Prestador de Servicios</h3>
    <p><strong>Echo Metrics</strong></p>
    <p>Agencia de Marketing Digital</p>
    <p>📧 ventas@echoMetrics.com</p>
    <p>Representada por: ${issued_by}</p>
  </div>
  <div class="party-box">
    <h3>Cliente</h3>
    <p><strong>${client.company_name}</strong></p>
    <p>Contacto: ${client.contact_name}</p>
    <p>📧 ${client.email}</p>
    ${client.phone ? `<p>📞 ${client.phone}</p>` : ''}
    ${client.rfc ? `<p>RFC: ${client.rfc}</p>` : ''}
  </div>
</div>

<h2>2. Servicios Contratados</h2>
<table class="services">
  <thead>
    <tr>
      <th>Servicio</th>
      <th>Tipo</th>
      <th>Cant.</th>
      <th>Precio</th>
    </tr>
  </thead>
  <tbody>
    ${serviceRows}
    <tr class="total-row">
      <td colspan="3"><strong>TOTAL ${hasRetainer ? '/ MES' : ''}</strong></td>
      <td><strong>$${total_usd.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD</strong></td>
    </tr>
  </tbody>
</table>

<h2>3. Condiciones de Pago</h2>
<div class="clause">
  ${hasOneTime ? `
  <p><strong>Servicios de Pago Único:</strong> 50% al firmar este contrato y 50% al entregar el proyecto final aprobado por el cliente.</p>` : ''}
  ${hasRetainer ? `
  <p><strong>Servicios de Retención Mensual:</strong> Pago el día 1 de cada mes mediante cargo automático a la tarjeta registrada en Stripe.</p>` : ''}
  <p style="margin-top:8px;">Método de pago: Stripe (tarjeta de crédito/débito) o PayPal. Los precios están expresados en USD. Todos los pagos son no reembolsables una vez iniciado el trabajo.</p>
  ${payment_terms ? `<p style="margin-top:8px;">${payment_terms}</p>` : ''}
</div>

<h2>4. Alcance y Entregables</h2>
<div class="clause">
  <p>El alcance del trabajo está definido por los servicios listados en la Sección 2. Cualquier requerimiento adicional fuera de este alcance será cotizado por separado. Echo Metrics se compromete a iniciar el trabajo en un plazo máximo de <strong>3 días hábiles</strong> después de confirmado el pago.</p>
</div>

<h2>5. Plazos de Entrega</h2>
<div class="clause">
  <p>Los tiempos de entrega dependen de la entrega oportuna de materiales por parte del Cliente (textos, imágenes, accesos). Cualquier retraso en la entrega de materiales por parte del Cliente extenderá el plazo de entrega proporcionalmente.</p>
</div>

<h2>6. Propiedad Intelectual</h2>
<div class="clause">
  <p>Una vez liquidado el 100% del pago acordado, todos los entregables pasan a ser propiedad exclusiva del Cliente. Echo Metrics se reserva el derecho de usar los proyectos en su portafolio sin revelar información confidencial.</p>
</div>

<h2>7. Confidencialidad</h2>
<div class="clause">
  <p>Ambas partes se comprometen a mantener la confidencialidad de la información sensible compartida durante la vigencia de este contrato y por un período de 2 años posterior a su terminación.</p>
</div>

<h2>8. Cancelación</h2>
<div class="clause">
  <p><strong>Servicios de pago único:</strong> Si el Cliente cancela después de iniciado el proyecto, Echo Metrics retiene el porcentaje correspondiente al trabajo realizado hasta la fecha de cancelación.</p>
  <p style="margin-top:6px;"><strong>Servicios de retención:</strong> El Cliente puede cancelar con 30 días de aviso previo por escrito. No se realizan reembolsos por el mes en curso.</p>
</div>

<h2>9. Limitación de Responsabilidad</h2>
<div class="clause">
  <p>Echo Metrics no garantiza posiciones específicas en buscadores (los algoritmos de Google están fuera de nuestro control). La responsabilidad máxima de Echo Metrics se limita al monto pagado por el servicio en cuestión.</p>
</div>

<h2>10. Aceptación y Firmas</h2>
<p style="margin-bottom:20px;font-size:10pt;">Al firmar este documento (físico o digitalmente), ambas partes aceptan todos los términos y condiciones establecidos en el presente contrato.</p>

<div class="signature-grid">
  <div class="signature-block">
    <br><br>
    <strong>${issued_by}</strong>
    Representante — Echo Metrics<br>
    Fecha: ________________________
  </div>
  <div class="signature-block">
    <br><br>
    <strong>${client.contact_name}</strong>
    ${client.company_name}<br>
    Fecha: ________________________
  </div>
</div>

<div class="footer">
  Echo Metrics · ventas@echoMetrics.com · www.echoMetrics.com<br>
  Este contrato fue generado automáticamente por el sistema ERP de Echo Metrics el ${issued_date}.
</div>

</body>
</html>`
}
