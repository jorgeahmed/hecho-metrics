// ============================================================
// HECHO METRICS — SEO Audit Engine
// Llama Google PageSpeed Insights API + chequeos adicionales
// Mapea los problemas encontrados a servicios del catálogo
// ============================================================

import { AuditIssue, AuditScores, RecommendedService, ServiceCatalogItem } from '@/types'
import { US_MARKET_PRICES } from './market-prices'

const PSI_API = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed'
const PSI_KEY = process.env.GOOGLE_PSI_API_KEY || ''

interface PSIResponse {
  lighthouseResult: {
    categories: Record<string, { score: number }>
    audits: Record<string, {
      score: number | null
      displayValue?: string
      description: string
      title: string
    }>
  }
}

// Mapa: audit PSI → servicio del catálogo
const AUDIT_TO_SERVICE: Record<string, { slug: string; severity: AuditIssue['severity'] }> = {
  'speed-index':               { slug: 'speed-boost',          severity: 'critical' },
  'first-contentful-paint':    { slug: 'speed-boost',          severity: 'critical' },
  'largest-contentful-paint':  { slug: 'speed-boost',          severity: 'critical' },
  'uses-optimized-images':     { slug: 'image-optimization',   severity: 'warning'  },
  'uses-webp-images':          { slug: 'image-optimization',   severity: 'warning'  },
  'uses-responsive-images':    { slug: 'image-optimization',   severity: 'warning'  },
  'document-title':            { slug: 'on-page-structure-fix', severity: 'critical' },
  'meta-description':          { slug: 'on-page-structure-fix', severity: 'critical' },
  'hreflang':                  { slug: 'on-page-structure-fix', severity: 'warning'  },
  'link-text':                 { slug: 'on-page-structure-fix', severity: 'warning'  },
  'crawlable-anchors':         { slug: 'on-page-structure-fix', severity: 'warning'  },
  'structured-data':           { slug: 'schema-markup',         severity: 'warning'  },
}

// Patrones de páginas de mantenimiento / coming soon
const MAINTENANCE_PATTERNS = [
  /opening\s+soon/i,
  /abrimos\s+pronto/i,
  /password[_-]page/i,
  /class=["'][^"']*password/i,
  /entering.*store.*password/i,
  /entrar\s+con\s+contrase[nñ]a/i,
  /this store is currently unavailable/i,
  /under\s+construction/i,
  /en\s+construcci[oó]n/i,
  /sitio\s+en\s+mantenimiento/i,
  /launching\s+soon/i,
]

function detectMaintenanceType(html: string): 'shopify' | 'maintenance' | null {
  const isShopify = /shopify|myshopify/i.test(html)
  const isMaintenance = MAINTENANCE_PATTERNS.some(p => p.test(html))
  if (!isMaintenance) return null
  return isShopify ? 'shopify' : 'maintenance'
}

// Pre-check: verifica web activa antes de PSI.
// Hace GET para detectar páginas de mantenimiento / coming soon.
async function checkSiteReachable(url: string): Promise<void> {
  const urls = url.startsWith('https://')
    ? [url, url.replace('https://', 'http://')]
    : [url]

  for (const tryUrl of urls) {
    try {
      const res = await fetch(tryUrl, {
        method: 'GET',
        redirect: 'follow',
        signal: AbortSignal.timeout(7000),
        cache: 'no-store',
      } as RequestInit)

      if (res.status < 1) continue

      const contentType = res.headers.get('content-type') ?? ''
      if (contentType.includes('text/html')) {
        const html = await res.text()
        const type = detectMaintenanceType(html)
        if (type === 'shopify')     throw new Error('SITE_SHOPIFY_MAINTENANCE')
        if (type === 'maintenance') throw new Error('SITE_MAINTENANCE')
      }

      return
    } catch (err) {
      if (err instanceof Error && (
        err.message === 'SITE_SHOPIFY_MAINTENANCE' ||
        err.message === 'SITE_MAINTENANCE'
      )) throw err
      // Error de red → intenta siguiente URL
    }
  }
  throw new Error('SITE_UNREACHABLE:NO_RESPONSE')
}

export async function runAudit(url: string): Promise<{
  scores: AuditScores
  issues: AuditIssue[]
  rawAudits: Record<string, unknown>
}> {
  const targetUrl = url.startsWith('http') ? url : `https://${url}`

  // Verifica conectividad antes de llamar a PSI
  await checkSiteReachable(targetUrl)

  const psiUrl = `${PSI_API}?url=${encodeURIComponent(targetUrl)}&strategy=mobile&category=performance&category=seo&category=accessibility&category=best-practices${PSI_KEY ? `&key=${PSI_KEY}` : ''}`

  const res = await fetch(psiUrl, { cache: 'no-store' } as RequestInit)

  if (!res.ok) {
    if (res.status === 429) {
      throw new Error('RATE_LIMIT: La API de Google está limitando las peticiones.')
    }
    if (res.status === 400) {
      // PSI devuelve 400 cuando el sitio no existe, no responde o la URL es inválida
      let reason = 'ERRORED_DOCUMENT_REQUEST'
      try {
        const body = await res.json()
        reason = body?.error?.errors?.[0]?.reason ?? reason
      } catch { /* ignore */ }
      throw new Error(`SITE_UNREACHABLE:${reason}`)
    }
    throw new Error(`PageSpeed API error: ${res.status}`)
  }

  const data: PSIResponse = await res.json()
  const lhr = data.lighthouseResult

  // PSI puede devolver 200 pero con runtimeError cuando el sitio no cargó
  const runtimeError = (data as Record<string, unknown> & { lighthouseResult?: { runtimeError?: { code?: string } } })
    ?.lighthouseResult?.runtimeError?.code
  if (runtimeError && runtimeError !== 'NO_ERROR') {
    throw new Error(`SITE_UNREACHABLE:${runtimeError}`)
  }

  const scores: AuditScores = {
    performance:   Math.round((lhr.categories['performance']?.score   ?? 0) * 100),
    seo:           Math.round((lhr.categories['seo']?.score           ?? 0) * 100),
    accessibility: Math.round((lhr.categories['accessibility']?.score ?? 0) * 100),
    best_practices:Math.round((lhr.categories['best-practices']?.score?? 0) * 100),
  }

  const issues: AuditIssue[] = []
  const seenServices = new Set<string>()

  for (const [auditId, mapping] of Object.entries(AUDIT_TO_SERVICE)) {
    const audit = lhr.audits[auditId]
    if (!audit) continue
    if (audit.score === null || audit.score >= 0.9) continue

    issues.push({
      type: auditId,
      severity: mapping.severity,
      title: audit.title,
      description: audit.description,
      fix_service_slug: mapping.slug,
      fix_price_usd: null, // se rellena con datos del catálogo
    })
    seenServices.add(mapping.slug)
  }

  // Chequeos adicionales propios
  if (scores.performance < 50) {
    if (!seenServices.has('speed-boost')) {
      issues.push({
        type: 'low-performance-score',
        severity: 'critical',
        title: 'Puntuación de rendimiento crítica',
        description: `Tu sitio obtuvo ${scores.performance}/100 en rendimiento. Esto afecta directamente el posicionamiento en Google.`,
        fix_service_slug: 'speed-boost',
        fix_price_usd: null,
      })
    }
  }

  if (scores.seo < 70) {
    if (!seenServices.has('on-page-structure-fix')) {
      issues.push({
        type: 'low-seo-score',
        severity: 'critical',
        title: 'Problemas críticos de SEO On-Page',
        description: `Puntuación SEO: ${scores.seo}/100. Tu sitio tiene problemas fundamentales que Google penaliza.`,
        fix_service_slug: 'on-page-structure-fix',
        fix_price_usd: null,
      })
    }
  }

  return { scores, issues, rawAudits: lhr.audits as Record<string, unknown> }
}

export function mapIssuesToServices(
  issues: AuditIssue[],
  catalog: ServiceCatalogItem[]
): { issues: AuditIssue[]; recommended: RecommendedService[]; total: number; marketTotal: number } {
  const catalogBySlug = Object.fromEntries(catalog.map(s => [s.slug, s]))
  const recommendedMap = new Map<string, RecommendedService>()
  let total = 0
  let marketTotal = 0

  const enrichedIssues = issues.map(issue => {
    if (!issue.fix_service_slug) return issue
    const service = catalogBySlug[issue.fix_service_slug]
    if (!service) return issue

    issue.fix_price_usd = service.price_usd

    if (!recommendedMap.has(service.slug)) {
      const marketPrice = US_MARKET_PRICES[service.slug] ?? Math.round(service.price_usd * 2.8)
      const savings = marketPrice - service.price_usd
      const savingsPct = Math.round((savings / marketPrice) * 100)

      recommendedMap.set(service.slug, {
        service,
        reason: `Soluciona ${issues.filter(i => i.fix_service_slug === service.slug).length} problema(s) detectado(s)`,
        issues_fixed: [],
        market_price_usd: marketPrice,
        savings_usd: savings,
        savings_pct: savingsPct,
      })
      total += service.price_usd
      marketTotal += marketPrice
    }
    recommendedMap.get(service.slug)!.issues_fixed.push(issue.title)

    return issue
  })

  return {
    issues: enrichedIssues,
    recommended: Array.from(recommendedMap.values()),
    total,
    marketTotal,
  }
}
