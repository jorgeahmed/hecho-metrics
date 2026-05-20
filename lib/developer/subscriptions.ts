// ============================================================
// HECHO METRICS — Developer Subscription Model
// ============================================================
// Gastos por proyecto:
//   Stripe:    2.9% + $0.30 (fee de la pasarela)
//   Overhead:  $15.00 fijos (Supabase, herramientas, soporte)
//   -----------------------------------------
//   Neto antes de comisión = precio - stripe - overhead
//   Echo Metrics: 30% del neto
//   Dev recibe:   70% del neto
//
// Escalado por proyectos completados EN EL MES:
//   0 completados  → 1 activo   (Starter base)
//   1 completado   → 2 activos  (Starter desbloqueado)
//   3 completados  → 4 activos  (Pro)
//   5+ completados (<160 hrs)  → Agency (coming soon)
// ============================================================

// ── Constantes financieras ────────────────────────────────────
export const STRIPE_PCT    = 0.029
export const STRIPE_FIXED  = 0.30
export const OVERHEAD_USD  = 15.00
export const ECHO_COMMISSION_PCT = 0.30

// ── Tiers ────────────────────────────────────────────────────
export type TierKey = 'starter' | 'pro' | 'agency' | 'business'

export interface SubscriptionTier {
  key: TierKey
  name: string
  emoji: string
  priceMonthly: number
  maxConcurrent: number       // proyectos activos simultáneos
  maxPerMonth: number | null  // null = sin límite
  comingSoon: boolean
  unlockAt: number | null     // proyectos completados en el mes para desbloquear (null = tier inicial)
  highlight: boolean
  features: string[]
  limitLabel: string
}

export const TIERS: Record<TierKey, SubscriptionTier> = {
  starter: {
    key: 'starter',
    name: 'Starter',
    emoji: '🚀',
    priceMonthly: 29,
    maxConcurrent: 1,
    maxPerMonth: 2,
    comingSoon: false,
    unlockAt: null,
    highlight: false,
    limitLabel: '1 proyecto activo · hasta 2/mes',
    features: [
      '1 proyecto activo a la vez',
      'Hasta 2 proyectos por mes',
      'Payout ~65% por proyecto',
      'Acceso al grupo de tareas',
      'Soporte por Telegram',
      'Dashboard de ganancias',
    ],
  },
  pro: {
    key: 'pro',
    name: 'Pro',
    emoji: '⭐',
    priceMonthly: 79,
    maxConcurrent: 4,
    maxPerMonth: 4,
    comingSoon: false,
    unlockAt: 1,  // se desbloquea al completar 1 proyecto
    highlight: true,
    limitLabel: 'Hasta 4 proyectos activos · hasta 4/mes',
    features: [
      'Hasta 4 proyectos activos a la vez',
      'Hasta 4 proyectos por mes',
      'Payout ~65% por proyecto',
      'Acceso prioritario a tareas nuevas',
      'Reporte mensual de ganancias detallado',
      'Soporte prioritario (< 4 h)',
    ],
  },
  agency: {
    key: 'agency',
    name: 'Agencia',
    emoji: '🏢',
    priceMonthly: 199,
    maxConcurrent: 99,
    maxPerMonth: null,
    comingSoon: true,
    unlockAt: 5,  // 5 proyectos/mes o equipo de 5 devs
    highlight: false,
    limitLabel: '5+ proyectos · hasta 5 desarrolladores',
    features: [
      'Proyectos ilimitados',
      'Hasta 5 desarrolladores en el equipo',
      'Payout ~65% por proyecto',
      'Dashboard de equipo',
      'Gestor de cuenta dedicado',
      'Facturación para empresas (RFC)',
    ],
  },
  business: {
    key: 'business',
    name: 'Business',
    emoji: '🌐',
    priceMonthly: 0,
    maxConcurrent: 99,
    maxPerMonth: null,
    comingSoon: true,
    unlockAt: null,
    highlight: false,
    limitLabel: 'Más de 5 devs · proyectos ilimitados',
    features: [
      'Todo de Agencia',
      'Más de 5 desarrolladores',
      'White label disponible',
      'Precio personalizado',
    ],
  },
}

// ── Calculadora de pago al dev ────────────────────────────────
export interface PayoutBreakdown {
  grossRevenue: number
  stripeFee: number
  overhead: number
  netRevenue: number
  echoCommission: number
  devPayout: number
  devPayoutPct: number
}

export function calculateDevPayout(projectPriceUsd: number): PayoutBreakdown {
  const stripeFee   = round(projectPriceUsd * STRIPE_PCT + STRIPE_FIXED)
  const overhead    = OVERHEAD_USD
  const netRevenue  = round(projectPriceUsd - stripeFee - overhead)
  const echoCommission = round(netRevenue * ECHO_COMMISSION_PCT)
  const devPayout   = round(netRevenue - echoCommission)
  const devPayoutPct = Math.round((devPayout / projectPriceUsd) * 100)

  return { grossRevenue: projectPriceUsd, stripeFee, overhead, netRevenue, echoCommission, devPayout, devPayoutPct }
}

// Tabla de payouts para los proyectos del catálogo
export const PAYOUT_EXAMPLES = [
  { label: 'Aceleración de Carga Web',      price: 360  },
  { label: 'Corrección On-Page SEO',         price: 315  },
  { label: 'Google Business Profile',        price: 450  },
  { label: 'Landing Page',                   price: 850  },
  { label: 'Sitio Web Completo',             price: 1500 },
  { label: 'Sitio Corporativo + Reservas',   price: 2500 },
].map(p => ({ ...p, breakdown: calculateDevPayout(p.price) }))

// ── Lógica de escalado ────────────────────────────────────────
// Cuántos proyectos puede tener activos según completados este mes
export function getMaxConcurrent(completedThisMonth: number): number {
  if (completedThisMonth >= 5) return 99 // Agency
  if (completedThisMonth >= 3) return 4  // Pro
  if (completedThisMonth >= 1) return 2  // Starter desbloqueado
  return 1                                // Starter base
}

// Tier actual según completados este mes y horas totales
export function getCurrentTier(completedThisMonth: number, hoursThisMonth = 0): TierKey {
  if (completedThisMonth >= 5 && hoursThisMonth < 160) return 'agency'
  if (completedThisMonth >= 3) return 'pro'
  return 'starter'
}

// Precio de suscripción que se cobra este mes
export function getSubscriptionPrice(tier: TierKey): number {
  return TIERS[tier].priceMonthly
}

// Próximo desbloqueo
export function getNextUnlock(completedThisMonth: number): {
  completedNeeded: number
  reward: string
  newConcurrent: number
} | null {
  if (completedThisMonth === 0) {
    return { completedNeeded: 1, reward: 'Desbloqueas 2 proyectos simultáneos', newConcurrent: 2 }
  }
  if (completedThisMonth < 3) {
    return { completedNeeded: 3, reward: 'Desbloqueas hasta 4 proyectos activos (Plan Pro)', newConcurrent: 4 }
  }
  if (completedThisMonth < 5) {
    return { completedNeeded: 5, reward: 'Desbloqueas el tier Agencia (5+ proyectos)', newConcurrent: 99 }
  }
  return null // Ya está en máximo
}

// ── Utilidades ────────────────────────────────────────────────
function round(n: number) { return Math.round(n * 100) / 100 }
