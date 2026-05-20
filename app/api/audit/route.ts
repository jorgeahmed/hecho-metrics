// ============================================================
// ECHO METRICS — Audit API
// POST /api/audit  { domain, email, name?, phone? }
// Modos:
//   1. PSI real    — con GOOGLE_PSI_API_KEY configurada (recomendado)
//   2. PSI sin key — hasta ~5 req/día gratis (desarrollo local)
// Cuando PSI devuelve 429 (rate limit) → retorna rate_limited:true
// y captura el lead para seguimiento manual. NUNCA muestra datos falsos.
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { runAudit, mapIssuesToServices } from '@/lib/audit/engine'
import { telegram } from '@/lib/telegram/bot'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { email, name, phone } = body
  const domain = (body.domain ?? '').replace(/^https?:\/\//, '').replace(/\/$/, '').toLowerCase()

  if (!domain || !email) {
    return NextResponse.json({ error: 'domain y email son requeridos' }, { status: 400 })
  }

  // ── 1. Correr auditoría con PSI real ──────────────────────
  let scores, issues
  try {
    const result = await runAudit(domain)
    scores = result.scores
    issues = result.issues
  } catch (err) {
    const msg = err instanceof Error ? err.message : ''

    const isNoWebsite = msg.startsWith('SITE_UNREACHABLE')
    const isShopify   = msg === 'SITE_SHOPIFY_MAINTENANCE'
    const isMaintenance = msg === 'SITE_MAINTENANCE'

    if (isNoWebsite || isShopify || isMaintenance) {
      const source = isShopify ? 'landing_audit_shopify' : isMaintenance ? 'landing_audit_maintenance' : 'landing_audit_no_website'
      createServiceClient().then(async (supabase) => {
        await supabase.from('leads').insert({
          name: name || email,
          email,
          phone: phone || null,
          website_url: domain,
          source,
        })
        const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID
        if (adminChatId) {
          telegram.noWebsite(adminChatId, { domain, email }).catch(() => {})
        }
      }).catch(() => {})

      return NextResponse.json({
        no_website: true,
        domain,
        shopify_maintenance: isShopify,
      }, { status: 200 })
    }

    if (msg.startsWith('RATE_LIMIT') || msg.includes('429')) {
      // PSI rate-limitado — capturar lead y notificar para análisis manual
      createServiceClient().then(async (supabase) => {
        await supabase.from('leads').insert({
          name: name || email,
          email,
          phone: phone || null,
          website_url: domain,
          source: 'landing_audit_rate_limited',
        })
        const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID
        if (adminChatId) {
          telegram.newLead(adminChatId, { name: name || email, email, website: domain }).catch(() => {})
        }
      }).catch(() => {})

      return NextResponse.json({ rate_limited: true, domain }, { status: 200 })
    }

    return NextResponse.json({ error: 'Error al procesar la auditoría. Intenta de nuevo.' }, { status: 500 })
  }

  // ── 2. Guardar en DB (no bloqueante) ──────────────────────
  let reportId = `demo-${Date.now()}`
  try {
    const supabase = await createServiceClient()

    // Insertar lead
    const { data: lead } = await supabase
      .from('leads')
      .insert({ name: name || email, email, phone: phone || null, website_url: domain, source: 'landing_audit' })
      .select('id')
      .single()

    // Obtener catálogo — fallback a hardcoded si Supabase no responde
    const { data: catalogFromDb } = await supabase
      .from('service_catalog')
      .select('*')
      .eq('is_active', true)

    const catalog = (catalogFromDb && catalogFromDb.length > 0)
      ? catalogFromDb
      : FALLBACK_CATALOG

    const { issues: enriched, recommended, total, marketTotal: mktTotal } = mapIssuesToServices(issues, catalog)

    // Guardar reporte (sin bloquear si falla)
    const { data: report } = await supabase
      .from('audit_reports')
      .insert({
        lead_id: lead?.id,
        domain,
        scores,
        issues: enriched,
        recommended_services: recommended,
        total_fix_price: total,
      })
      .select('id')
      .single()

    if (report?.id) reportId = report.id

    const pdfUrl = reportId.startsWith('demo-')
      ? null
      : `${process.env.NEXT_PUBLIC_URL}/api/audit/${reportId}/pdf`

    // Notificación técnica rica al admin (no bloqueante)
    const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID
    if (adminChatId) {
      telegram.auditTechnicalDetail(adminChatId, {
        domain,
        email,
        scores,
        issues: enriched,
        recommended,
        total,
        pdfUrl,
      }).catch(() => {})
    }

    const { issues: finalIssues, recommended: finalRecommended, total: finalTotal, marketTotal } = { issues: enriched, recommended, total, marketTotal: mktTotal }

    // Deeplink para el bot de Telegram del cliente
    const botUsername = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME
    const telegramDeeplink = (botUsername && !reportId.startsWith('demo-'))
      ? `https://t.me/${botUsername}?start=${reportId}`
      : null

    return NextResponse.json({
      success: true,
      report_id: reportId,
      scores,
      issues: finalIssues,
      recommended: finalRecommended,
      total_fix_price: finalTotal,
      market_total: marketTotal,
      pdf_url: pdfUrl,
      telegram_deeplink: telegramDeeplink,
    })

  } catch (dbErr) {
    console.warn('DB unavailable, returning results without persistence:', dbErr)

    const { issues: enriched, recommended, total, marketTotal } = mapIssuesToServices(issues, FALLBACK_CATALOG)

    return NextResponse.json({
      success: true,
      report_id: reportId,
      scores,
      issues: enriched,
      recommended,
      total_fix_price: total,
      market_total: marketTotal,
      pdf_url: null,
    })
  }
}

// Catálogo mínimo hardcoded para cuando Supabase no está configurado
const FALLBACK_CATALOG = [
  { id: '1', slug: 'speed-boost',         price_usd: 360,  name_es: 'Aceleración de Carga Web',       billing: 'one_time', category: 'technical_seo', name_en: 'Speed Boost',           activities_es: '', activities_en: '', sort_order: 1, is_active: true },
  { id: '2', slug: 'image-optimization',  price_usd: 180,  name_es: 'Optimización de Imágenes',       billing: 'one_time', category: 'technical_seo', name_en: 'Image Optimization',    activities_es: '', activities_en: '', sort_order: 2, is_active: true },
  { id: '3', slug: 'on-page-structure-fix',price_usd: 315, name_es: 'Corrección On-Page',             billing: 'one_time', category: 'technical_seo', name_en: 'On-Page Fix',           activities_es: '', activities_en: '', sort_order: 3, is_active: true },
  { id: '4', slug: 'schema-markup',       price_usd: 225,  name_es: 'Schema Markup',                  billing: 'one_time', category: 'technical_seo', name_en: 'Schema Markup',         activities_es: '', activities_en: '', sort_order: 4, is_active: true },
  { id: '5', slug: 'google-business-setup',price_usd: 450, name_es: 'Google Business Profile Setup', billing: 'one_time', category: 'local_seo',     name_en: 'GBP Setup',             activities_es: '', activities_en: '', sort_order: 5, is_active: true },
] as import('@/types').ServiceCatalogItem[]
