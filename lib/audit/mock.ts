// ============================================================
// HECHO METRICS — Mock Audit Engine
// Genera resultados realistas para demo/fallback
// ============================================================

import { AuditIssue, AuditScores } from '@/types'

export function getMockAudit(domain: string): { scores: AuditScores; issues: AuditIssue[] } {
  // Seed determinista por dominio
  const seed = domain.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  const pick = (min: number, max: number) => min + (seed % (max - min + 1))

  const scores: AuditScores = {
    performance:    pick(22, 58),
    seo:            pick(41, 69),
    accessibility:  pick(52, 77),
    best_practices: pick(48, 73),
  }

  const allIssues: AuditIssue[] = [
    {
      type: 'largest-contentful-paint',
      severity: 'critical',
      title: 'Tiempo de carga crítico (LCP > 4s)',
      description:
        'Tu sitio tarda más de 4 segundos en mostrar el contenido principal. ' +
        'Google usa esto como señal directa de ranking: sitios lentos aparecen más abajo en los resultados. ' +
        'El 53% de los usuarios móviles abandona una página si tarda más de 3 segundos.',
      fix_service_slug: 'speed-boost',
      fix_price_usd: null,
    },
    {
      type: 'meta-description',
      severity: 'critical',
      title: 'Meta descripción ausente o no optimizada',
      description:
        'No tienes una meta descripción SEO. Es el texto que Google muestra debajo del título ' +
        'en los resultados de búsqueda. Sin ella, Google genera uno automático que rara vez convierte. ' +
        'Una buena meta descripción puede aumentar el CTR (clics) hasta un 30%.',
      fix_service_slug: 'on-page-structure-fix',
      fix_price_usd: null,
    },
    {
      type: 'document-title',
      severity: 'critical',
      title: 'Título de página sin palabras clave locales',
      description:
        'Tu título no incluye la ciudad ni el tipo de negocio. Cuando alguien busca ' +
        '"restaurante [ciudad]" en Google, tu sitio no compite porque el título no lo señala como relevante. ' +
        'El título es el factor SEO on-page más importante.',
      fix_service_slug: 'on-page-structure-fix',
      fix_price_usd: null,
    },
    {
      type: 'structured-data',
      severity: 'warning',
      title: 'Sin Schema Markup — Google no conoce tu menú ni horarios',
      description:
        'No tienes datos estructurados JSON-LD. Google no puede mostrar tu horario, dirección, ' +
        'tipo de cocina ni reseñas directamente en los resultados de búsqueda (rich results / knowledge panel). ' +
        'Los restaurantes con Schema correctamente implementado aparecen en el Knowledge Graph de Google.',
      fix_service_slug: 'schema-markup',
      fix_price_usd: null,
    },
    {
      type: 'uses-webp-images',
      severity: 'warning',
      title: 'Imágenes en JPEG/PNG — sin optimización WebP',
      description:
        'Las imágenes de tu sitio no están en formato WebP. Este formato reduce el peso ' +
        'de las imágenes hasta un 35% sin pérdida de calidad visible. ' +
        'En móvil, imágenes pesadas son la causa #1 de cargas lentas y rebote de usuarios.',
      fix_service_slug: 'image-optimization',
      fix_price_usd: null,
    },
    {
      type: 'uses-responsive-images',
      severity: 'warning',
      title: 'Imágenes no adaptadas al tamaño de pantalla',
      description:
        'Tu sitio carga la misma imagen en un iPhone que en una pantalla 4K de escritorio. ' +
        'Esto desperdicia entre 2x y 5x más datos en móvil y ralentiza significativamente la carga. ' +
        'El 70% del tráfico de restaurantes llega desde teléfonos.',
      fix_service_slug: 'image-optimization',
      fix_price_usd: null,
    },
    {
      type: 'google-business-incomplete',
      severity: 'critical',
      title: 'Google Business Profile incompleto o sin verificar',
      description:
        'Tu perfil en Google Maps tiene información incompleta, desactualizada o sin fotos ' +
        'profesionales geo-etiquetadas. Los restaurantes con perfiles verificados y completos ' +
        'reciben 42% más solicitudes de ruta y aparecen en el Local Pack (los 3 resultados del mapa).',
      fix_service_slug: 'google-business-setup',
      fix_price_usd: null,
    },
    {
      type: 'crawlable-anchors',
      severity: 'warning',
      title: 'Enlaces internos no rastreables por Google',
      description:
        'Algunos enlaces de tu sitio usan JavaScript o están mal formados, impidiendo que ' +
        'los robots de Google los sigan. Esto significa que páginas importantes (menú, reservaciones) ' +
        'podrían no estar indexadas en absoluto.',
      fix_service_slug: 'on-page-structure-fix',
      fix_price_usd: null,
    },
    {
      type: 'nap-consistency',
      severity: 'info',
      title: 'Inconsistencia NAP en directorios locales',
      description:
        'Tu Nombre, Dirección y Teléfono (NAP) difieren entre tu sitio, Google Maps, Yelp y ' +
        'TripAdvisor. Google usa la consistencia del NAP para validar la confiabilidad de un negocio. ' +
        'Inconsistencias reducen tu posición en búsquedas locales.',
      fix_service_slug: 'nap-syndication',
      fix_price_usd: null,
    },
  ]

  // Seleccionar issues basado en el seed para consistencia por dominio
  const criticalCount = 2 + (seed % 2) // 2-3 críticos
  const warningCount  = 2 + (seed % 2) // 2-3 warnings
  const infoCount     = 1

  const criticals = allIssues.filter(i => i.severity === 'critical').slice(0, criticalCount)
  const warnings  = allIssues.filter(i => i.severity === 'warning').slice(0, warningCount)
  const infos     = allIssues.filter(i => i.severity === 'info').slice(0, infoCount)

  return { scores, issues: [...criticals, ...warnings, ...infos] }
}
