import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { AuditIssue, AuditScores, RecommendedService } from '@/types'

interface ReportRow {
  domain: string
  scores: AuditScores
  issues: AuditIssue[]
  recommended_services: RecommendedService[]
  total_fix_price: number
  created_at: string
}

function buildAuditHTML(report: ReportRow): string {
  const avg = Math.round(
    (report.scores.performance + report.scores.seo + report.scores.accessibility + report.scores.best_practices) / 4
  )

  const scoreColor = (s: number) =>
    s >= 90 ? '#22c55e' : s >= 50 ? '#f59e0b' : '#ef4444'

  const severityLabel: Record<string, string> = { critical: 'Crítico', warning: 'Advertencia', info: 'Info' }
  const severityColor: Record<string, string> = { critical: '#ef4444', warning: '#f59e0b', info: '#6c63ff' }

  const issueRows = report.issues.map(i => `
    <tr>
      <td><span style="color:${severityColor[i.severity] ?? '#999'};font-weight:700;font-size:9pt;">${severityLabel[i.severity] ?? i.severity}</span></td>
      <td style="font-weight:600;">${i.title}</td>
      <td style="color:#666;font-size:9pt;">${i.description ?? ''}</td>
    </tr>
  `).join('')

  const serviceRows = report.recommended_services.map(({ service, market_price_usd, savings_pct }) => `
    <tr>
      <td style="font-weight:600;">${service.name_es}</td>
      <td style="text-align:right;text-decoration:line-through;color:#999;">$${market_price_usd.toLocaleString('en-US')} USD</td>
      <td style="text-align:right;color:#6c63ff;font-weight:700;">$${service.price_usd.toLocaleString('en-US')} USD</td>
      <td style="text-align:right;color:#22c55e;font-weight:700;">-${savings_pct}%</td>
    </tr>
  `).join('')

  const date = new Date(report.created_at).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })

  // ── Resumen coloquial ──────────────────────────────────────
  const criticalCount = report.issues.filter(i => i.severity === 'critical').length
  const warningCount  = report.issues.filter(i => i.severity === 'warning').length

  type Grade = { label: string; emoji: string; color: string; bg: string; headline: string; body: string }
  const grade: Grade = avg >= 85
    ? { label: 'Excelente', emoji: '🌟', color: '#16a34a', bg: '#f0fdf4',
        headline: 'Tu sitio web está en muy buena forma',
        body: 'Google lo valora alto, carga rápido y los usuarios tienen una buena experiencia. Hay algunos detalles que podemos afinar para llevarlo al siguiente nivel, pero en general estás por encima del promedio.' }
    : avg >= 65
    ? { label: 'Regular', emoji: '⚠️', color: '#b45309', bg: '#fffbeb',
        headline: 'Tu sitio tiene áreas importantes que mejorar',
        body: 'Hay problemas que Google ya está viendo y que afectan cuántas personas te encuentran en internet. No es una emergencia, pero si los dejas sin atender, la competencia que sí los corrige va a aparecer antes que tú.' }
    : { label: 'Crítico', emoji: '🚨', color: '#dc2626', bg: '#fef2f2',
        headline: 'Tu sitio tiene problemas serios que te están costando clientes',
        body: 'Google penaliza sitios con estas fallas mostrándolos en posiciones bajas o directamente dejándolos fuera de los resultados. Cada día que pasa sin corregir esto, clientes que te buscan los están encontrando a tus competidores.' }

  const issuesSummary = (() => {
    const lines: string[] = []
    const hasSpeed = report.issues.some(i => i.fix_service_slug === 'speed-boost')
    const hasImages = report.issues.some(i => i.fix_service_slug === 'image-optimization')
    const hasOnPage = report.issues.some(i => i.fix_service_slug === 'on-page-structure-fix')
    const hasSchema = report.issues.some(i => i.fix_service_slug === 'schema-markup')

    if (hasSpeed)   lines.push('<li><strong>Carga lenta:</strong> Tu sitio tarda demasiado en mostrarse. El 53% de los usuarios abandona una página si tarda más de 3 segundos — y Google te baja en el ranking por esto.</li>')
    if (hasImages)  lines.push('<li><strong>Imágenes sin optimizar:</strong> Las fotos de tu sitio pesan demasiado. Esto lo hace más lento y consume más datos del celular de tus visitantes.</li>')
    if (hasOnPage)  lines.push('<li><strong>Información que Google no puede leer bien:</strong> Tu sitio no tiene los títulos y descripciones que Google necesita para entender qué ofreces y a quién. Resultado: apareces menos en búsquedas relevantes.</li>')
    if (hasSchema)  lines.push('<li><strong>Google no conoce los detalles de tu negocio:</strong> No tienes el "código especial" que permite a Google mostrar tu horario, dirección y calificaciones directamente en los resultados de búsqueda.</li>')
    if (lines.length === 0 && report.issues.length > 0) {
      lines.push('<li>Se encontraron áreas de mejora en el comportamiento técnico del sitio que afectan la visibilidad en buscadores.</li>')
    }
    return lines.join('\n')
  })()

  const totalSavings = report.recommended_services.reduce((acc, r) => acc + r.savings_usd, 0)
  const marketTotal  = report.recommended_services.reduce((acc, r) => acc + r.market_price_usd, 0)

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family:'Helvetica Neue',Arial,sans-serif; color:#1a1a2e; font-size:11pt; line-height:1.6; background:#fff; }
  .page { padding:40px 48px; max-width:820px; margin:0 auto; }
  @media print { .page-break { page-break-before:always; } body { -webkit-print-color-adjust:exact; print-color-adjust:exact; } }

  /* ── Header ── */
  .header { display:flex; justify-content:space-between; align-items:flex-start; border-bottom:3px solid #6c63ff; padding-bottom:20px; margin-bottom:30px; }
  .logo { font-size:22pt; font-weight:800; color:#6c63ff; letter-spacing:-1px; }
  .logo span { color:#1a1a2e; }
  .meta { text-align:right; font-size:9pt; color:#666; }
  .meta strong { display:block; font-size:13pt; color:#1a1a2e; margin-bottom:4px; }
  .domain-label { color:#6c63ff; font-weight:700; font-size:13pt; }

  /* ── Section labels ── */
  .section-tag { display:inline-block; font-size:8pt; font-weight:800; text-transform:uppercase; letter-spacing:.8px; border-radius:20px; padding:3px 12px; margin-bottom:10px; }
  .tag-client { background:#ede9ff; color:#4c1d95; }
  .tag-tech   { background:#e0f2fe; color:#075985; }
  h2 { font-size:12pt; color:#6c63ff; margin:26px 0 10px; text-transform:uppercase; letter-spacing:.5px; border-left:4px solid #6c63ff; padding-left:10px; }

  /* ── Grade banner ── */
  .grade-banner { border-radius:10px; padding:20px 24px; margin-bottom:20px; }
  .grade-top { display:flex; align-items:center; gap:14px; margin-bottom:10px; }
  .grade-circle { width:64px; height:64px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:22pt; font-weight:900; flex-shrink:0; }
  .grade-headline { font-size:14pt; font-weight:800; line-height:1.3; }
  .grade-sub { font-size:9pt; font-weight:700; text-transform:uppercase; letter-spacing:.5px; opacity:.7; margin-top:2px; }
  .grade-body { font-size:10.5pt; line-height:1.65; }

  /* ── Issue bullets ── */
  .issue-list { list-style:none; padding:0; margin:14px 0; }
  .issue-list li { font-size:10pt; color:#444; padding:8px 12px 8px 14px; border-left:3px solid #e5e3f5; margin-bottom:8px; line-height:1.55; background:#fafafa; border-radius:0 6px 6px 0; }
  .issue-list li strong { color:#1a1a2e; }

  /* ── Stats row ── */
  .stats-row { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; margin:16px 0; }
  .stat-box { border:1px solid #e5e3f5; border-radius:8px; padding:12px; text-align:center; }
  .stat-value { font-size:20pt; font-weight:900; color:#6c63ff; }
  .stat-label { font-size:8.5pt; color:#666; margin-top:3px; line-height:1.4; }

  /* ── CTA box ── */
  .cta-box { background:#f8f7ff; border:1px solid #c4b5fd; border-radius:10px; padding:18px 22px; margin:20px 0; }
  .cta-box strong { display:block; font-size:12pt; color:#4c1d95; margin-bottom:6px; }
  .cta-price { font-size:18pt; font-weight:900; color:#6c63ff; }
  .cta-market { font-size:9pt; color:#999; text-decoration:line-through; }
  .cta-savings { font-size:9pt; color:#16a34a; font-weight:700; margin-left:8px; }

  /* ── Divider ── */
  .section-divider { border:none; border-top:2px dashed #e5e3f5; margin:36px 0; }

  /* ── Tech section ── */
  .scores { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-bottom:24px; }
  .score-box { border:1px solid #e0e0f0; border-radius:8px; padding:12px; text-align:center; }
  .score-value { font-size:26pt; font-weight:900; }
  .score-label { font-size:8pt; color:#666; text-transform:uppercase; letter-spacing:.5px; }
  table { width:100%; border-collapse:collapse; margin:10px 0; }
  th { background:#6c63ff; color:white; padding:8px 10px; text-align:left; font-size:9pt; }
  td { padding:8px 10px; border-bottom:1px solid #eee; font-size:10pt; }
  tr:last-child td { border-bottom:none; }
  .total-row td { background:#f0eeff; font-weight:700; border-top:2px solid #6c63ff; }

  /* ── Footer ── */
  .footer { margin-top:40px; text-align:center; font-size:8pt; color:#999; border-top:1px solid #eee; padding-top:16px; }
</style>
</head>
<body>
<div class="page">

<!-- ── Header ── -->
<div class="header">
  <div>
    <div class="logo">Echo<span>Metrics</span></div>
    <div style="font-size:9pt;color:#666;margin-top:4px;">Agencia de Marketing Digital & Tecnología</div>
  </div>
  <div class="meta">
    <strong>REPORTE DE AUDITORÍA SEO</strong>
    Dominio: <span class="domain-label">${report.domain}</span><br>
    Fecha: ${date}<br>
    Puntuación global: ${avg}/100
  </div>
</div>


<!-- ============================================================
     PARTE 1 — RESUMEN PARA EL CLIENTE
============================================================ -->
<div class="section-tag tag-client">Parte 1 · Resumen ejecutivo</div>

<!-- Grade banner -->
<div class="grade-banner" style="background:${grade.bg}; border:1px solid ${grade.color}40;">
  <div class="grade-top">
    <div class="grade-circle" style="background:${grade.color}20; color:${grade.color};">${grade.emoji}</div>
    <div>
      <div class="grade-sub" style="color:${grade.color};">Estado del sitio · ${grade.label}</div>
      <div class="grade-headline" style="color:${grade.color};">${grade.headline}</div>
    </div>
  </div>
  <div class="grade-body" style="color:#374151;">${grade.body}</div>
</div>

<!-- Stats -->
<div class="stats-row">
  <div class="stat-box">
    <div class="stat-value">${avg}/100</div>
    <div class="stat-label">Puntuación global<br>según Google</div>
  </div>
  <div class="stat-box">
    <div class="stat-value" style="color:#ef4444;">${criticalCount}</div>
    <div class="stat-label">Problemas críticos<br>que Google penaliza</div>
  </div>
  <div class="stat-box">
    <div class="stat-value" style="color:#f59e0b;">${warningCount}</div>
    <div class="stat-label">Advertencias que<br>frenan el crecimiento</div>
  </div>
</div>

${issuesSummary ? `
<!-- What it means in plain language -->
<div style="margin:18px 0 8px;font-size:11pt;font-weight:800;color:#1a1a2e;">¿Qué significa esto para tu negocio?</div>
<ul class="issue-list">
  ${issuesSummary}
</ul>
` : ''}

${report.recommended_services.length > 0 ? `
<!-- What we recommend -->
<div style="margin:20px 0 8px;font-size:11pt;font-weight:800;color:#1a1a2e;">Lo que recomendamos hacer</div>
<ul class="issue-list">
  ${report.recommended_services.map(r => `<li><strong>${r.service.name_es}</strong> — ${r.reason}. Precio: <strong>$${r.service.price_usd.toLocaleString('en-US')} USD</strong> (vs $${r.market_price_usd.toLocaleString('en-US')} USD en EE.UU.).</li>`).join('\n')}
</ul>

<!-- CTA box -->
<div class="cta-box">
  <strong>¿Cuánto cuesta arreglarlo todo?</strong>
  <span class="cta-price">$${report.total_fix_price.toLocaleString('en-US')} USD</span>
  ${marketTotal > 0 ? `<span class="cta-market">$${marketTotal.toLocaleString('en-US')} USD en EE.UU.</span>` : ''}
  ${totalSavings > 0 ? `<span class="cta-savings">Ahorras $${totalSavings.toLocaleString('en-US')} USD (${Math.round((totalSavings/marketTotal)*100)}%)</span>` : ''}
  <div style="font-size:9.5pt;color:#555;margin-top:8px;">Sin contratos a largo plazo · Garantía de satisfacción 30 días · Contáctanos y empezamos esta semana.</div>
</div>
` : `
<div class="cta-box">
  <strong>Tu sitio está en buen estado</strong>
  <div style="font-size:9.5pt;color:#555;margin-top:4px;">Podemos ayudarte a mantenerlo y seguir mejorando su posicionamiento. Escríbenos si quieres una consulta gratuita.</div>
</div>
`}


<!-- ============================================================
     PARTE 2 — DETALLE TÉCNICO
============================================================ -->
<hr class="section-divider">
<div class="section-tag tag-tech">Parte 2 · Análisis técnico detallado</div>

<h2>1. Puntuaciones Google PageSpeed Insights</h2>
<div class="scores">
  ${(['performance','seo','accessibility','best_practices'] as const).map(key => {
    const labels: Record<string, string> = { performance:'Rendimiento', seo:'SEO', accessibility:'Accesibilidad', best_practices:'Best Practices' }
    const val = report.scores[key]
    return `<div class="score-box">
      <div class="score-value" style="color:${scoreColor(val)}">${val}</div>
      <div class="score-label">${labels[key]}</div>
    </div>`
  }).join('')}
</div>

<h2>2. Problemas Detectados (${report.issues.length} total)</h2>
<table>
  <thead><tr><th style="width:12%">Nivel</th><th style="width:35%">Problema</th><th>Descripción técnica</th></tr></thead>
  <tbody>${issueRows || '<tr><td colspan="3" style="color:#666;text-align:center;padding:16px;">No se detectaron problemas significativos</td></tr>'}</tbody>
</table>

${report.recommended_services.length > 0 ? `
<h2>3. Plan de Solución con Precios</h2>
<table>
  <thead><tr><th>Servicio</th><th style="text-align:right">Precio agencia EE.UU.</th><th style="text-align:right">Echo Metrics</th><th style="text-align:right">Ahorro</th></tr></thead>
  <tbody>
    ${serviceRows}
    <tr class="total-row">
      <td colspan="2">TOTAL CON ECHO METRICS</td>
      <td style="text-align:right">$${report.total_fix_price.toLocaleString('en-US')} USD</td>
      <td></td>
    </tr>
  </tbody>
</table>
` : ''}

<div class="footer">
  Echo Metrics · ventas@echoMetrics.com · www.echoMetrics.com<br>
  Reporte generado automáticamente el ${date} con datos de Google PageSpeed Insights API v5.<br>
  Puntuaciones pueden variar ±5 pts entre ejecuciones según condiciones de red.
</div>

</div>
</body>
</html>`
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  if (id.startsWith('demo-')) {
    return NextResponse.json({ error: 'Reporte de demo — no persistido' }, { status: 404 })
  }

  const supabase = await createServiceClient()

  const { data: report, error } = await supabase
    .from('audit_reports')
    .select('domain, scores, issues, recommended_services, total_fix_price, created_at')
    .eq('id', id)
    .single()

  if (error || !report) {
    return NextResponse.json({ error: 'Reporte no encontrado' }, { status: 404 })
  }

  const html = buildAuditHTML(report as ReportRow)

  let pdfBuffer: Uint8Array | null = null
  try {
    const puppeteer = await import('puppeteer')
    const browser = await puppeteer.default.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] })
    const page = await browser.newPage()
    await page.setContent(html, { waitUntil: 'load' })
    const buf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '20px', bottom: '20px', left: '0', right: '0' },
    })
    pdfBuffer = new Uint8Array(buf)
    await browser.close()
  } catch (err) {
    console.error('Puppeteer error:', err)
  }

  if (!pdfBuffer) {
    return new NextResponse(html, {
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    })
  }

  return new NextResponse(pdfBuffer as unknown as BodyInit, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="audit-${report.domain}-echometrics.pdf"`,
    },
  })
}
