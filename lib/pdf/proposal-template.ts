// ============================================================
// ECHO METRICS — Proposal Template
// Genera HTML de propuesta de servicios para cliente sin web
// ============================================================

interface ProposalParams {
  domain: string
  email?: string
}

export function buildProposalHTML({ domain, email }: ProposalParams): string {
  const date = new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Propuesta de Servicios Digitales — ${domain}</title>
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family:'Helvetica Neue',Arial,sans-serif; color:#1a1a2e; font-size:10.5pt; line-height:1.6; background:#fff; }
  .page { padding:38px 48px; max-width:800px; margin:0 auto; }
  @media print {
    .page-break { page-break-before:always; }
    body { -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  }

  /* ── Header ── */
  .doc-header { display:flex; justify-content:space-between; align-items:flex-start; border-bottom:3px solid #6c63ff; padding-bottom:22px; margin-bottom:28px; }
  .logo { font-size:22pt; font-weight:900; color:#6c63ff; letter-spacing:-1px; }
  .logo span { color:#1a1a2e; }
  .logo-sub { font-size:8.5pt; color:#888; margin-top:3px; }
  .doc-meta { text-align:right; font-size:9pt; color:#666; }
  .doc-meta .doc-title { font-size:13pt; font-weight:800; color:#1a1a2e; display:block; margin-bottom:4px; }
  .doc-meta .domain-label { color:#6c63ff; font-weight:700; font-size:11pt; display:block; }

  /* ── Alert box ── */
  .alert { border-radius:8px; padding:14px 18px; margin:18px 0; font-size:9.5pt; }
  .alert-amber { background:#fffbeb; border-left:4px solid #f59e0b; color:#78350f; }
  .alert-purple { background:#f8f7ff; border-left:4px solid #6c63ff; color:#3730a3; }
  .alert-green  { background:#f0fdf4; border-left:4px solid #22c55e; color:#14532d; }
  .alert strong { display:block; margin-bottom:4px; font-size:10.5pt; }

  /* ── Section headers ── */
  .section-header { background:#6c63ff; color:#fff; padding:10px 16px; border-radius:6px; font-size:11pt; font-weight:800; margin:28px 0 4px; letter-spacing:.2px; }
  .section-note { color:#777; font-size:8.5pt; margin-bottom:14px; padding-left:2px; font-style:italic; }

  /* ── Product cards ── */
  .product { border:1px solid #e5e3f5; border-radius:8px; padding:15px 17px; margin-bottom:13px; }
  .product-top { display:flex; justify-content:space-between; align-items:flex-start; gap:12px; margin-bottom:10px; }
  .product-left { flex:1; min-width:0; }
  .product-icon { font-size:16pt; margin-bottom:2px; }
  .product-name { font-size:12pt; font-weight:800; color:#1a1a2e; }
  .product-tag  { font-size:8pt; color:#888; margin-top:1px; }
  .product-right { text-align:right; flex-shrink:0; }
  .product-price { font-size:14pt; font-weight:900; color:#6c63ff; display:block; }
  .product-billing { font-size:8pt; color:#888; }
  .product-us { font-size:8pt; color:#c0bde8; text-decoration:line-through; }
  .client-badge { display:inline-block; font-size:7.5pt; font-weight:700; border-radius:20px; padding:2px 9px; margin-bottom:6px; }
  .badge-client { background:#fff3e0; color:#e65100; border:1px solid #ffcc80; }
  .badge-us     { background:#ede9ff; color:#4c1d95; border:1px solid #c4b5fd; }
  .badge-time   { background:#f0fdf4; color:#14532d; border:1px solid #bbf7d0; }
  .field-label { font-size:8pt; font-weight:800; text-transform:uppercase; letter-spacing:.6px; color:#6c63ff; margin:9px 0 3px; }
  .product p { font-size:9.5pt; color:#555; line-height:1.55; }
  .product ul { list-style:none; padding:0; }
  .product ul li { font-size:9pt; color:#555; padding:2px 0 2px 18px; position:relative; line-height:1.45; }
  .product ul li:before { content:'✓'; position:absolute; left:0; color:#6c63ff; font-weight:700; }
  .product hr { border:none; border-top:1px solid #eee; margin:10px 0; }

  /* ── Infra table ── */
  .infra-table { width:100%; border-collapse:collapse; margin:12px 0; font-size:9.5pt; }
  .infra-table th { background:#6c63ff; color:#fff; padding:8px 12px; text-align:left; font-size:8.5pt; }
  .infra-table td { padding:9px 12px; border-bottom:1px solid #eee; vertical-align:top; }
  .infra-table tr:last-child td { border-bottom:none; }
  .infra-table .who { font-size:8pt; color:#888; }

  /* ── Plans ── */
  .plans-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; margin:14px 0; }
  .plan-card { border:1px solid #e5e3f5; border-radius:8px; padding:14px; }
  .plan-card.highlight { border-color:#6c63ff; background:#f8f7ff; }
  .plan-card.vip-card  { border-color:#f59e0b80; background:#fffdf0; }
  .plan-name  { font-size:9pt; font-weight:900; text-transform:uppercase; letter-spacing:.5px; margin-bottom:3px; }
  .plan-badge { display:inline-block; font-size:7pt; font-weight:700; border-radius:20px; padding:1px 8px; margin-bottom:6px; }
  .pb-pop { background:#ede9ff; color:#6c63ff; }
  .pb-vip { background:#fef3c7; color:#92400e; }
  .plan-price { font-size:19pt; font-weight:900; color:#6c63ff; }
  .plan-hrs   { font-size:8pt; color:#888; margin-bottom:8px; }
  .plan-includes li:before { color:#6c63ff; }
  .plan-savings { font-size:8pt; color:#16a34a; font-weight:700; margin-top:8px; border-top:1px solid #eee; padding-top:6px; }

  /* ── Social add-on ── */
  .social-addon { border:1px solid #f9a8d4; border-radius:8px; padding:15px 17px; background:#fdf2f8; margin:13px 0; }
  .social-title { font-size:12pt; font-weight:800; color:#831843; margin-bottom:4px; }
  .social-price { font-size:14pt; font-weight:900; color:#be185d; }
  .social-us    { font-size:8.5pt; color:#f9a8d4; text-decoration:line-through; }
  .social ul li:before { color:#be185d; }

  /* ── Timeline ── */
  .timeline { margin:14px 0; }
  .tl-item  { display:flex; gap:12px; margin-bottom:11px; align-items:flex-start; }
  .tl-dot   { width:34px; height:34px; border-radius:8px; display:flex; align-items:center; justify-content:center; font-size:15px; flex-shrink:0; }
  .tl-purple { background:#ede9ff; }
  .tl-green  { background:#f0fdf4; }
  .tl-phase { font-size:8pt; font-weight:700; color:#6c63ff; }
  .tl-phase.green-phase { color:#16a34a; }
  .tl-title { font-size:10pt; font-weight:700; }
  .tl-desc  { font-size:8.5pt; color:#666; margin-top:1px; line-height:1.45; }

  /* ── Stats row ── */
  .stats-row { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; margin:16px 0; }
  .stat-box  { border:1px solid #e5e3f5; border-radius:8px; padding:12px; text-align:center; }
  .stat-value { font-size:20pt; font-weight:900; color:#6c63ff; }
  .stat-label { font-size:8.5pt; color:#666; margin-top:3px; line-height:1.4; }

  /* ── Footer ── */
  .doc-footer { border-top:1px solid #e5e3f5; margin-top:40px; padding-top:16px; text-align:center; font-size:8pt; color:#aaa; }
  .doc-footer strong { color:#6c63ff; }
</style>
</head>
<body>
<div class="page">

<!-- ============================================================
     SECCIÓN 1: ENCABEZADO
============================================================ -->
<div class="doc-header">
  <div>
    <div class="logo">Echo<span>Metrics</span></div>
    <div class="logo-sub">Agencia de Marketing Digital &amp; Tecnología</div>
  </div>
  <div class="doc-meta">
    <span class="doc-title">PROPUESTA DE SERVICIOS DIGITALES</span>
    <span class="domain-label">${domain}</span>
    <span>Fecha: ${date}</span><br>
    ${email ? `<span>Preparado para: ${email}</span>` : ''}
  </div>
</div>

<!-- ── Situación actual ── -->
<div class="alert alert-amber">
  <strong>⚠ Situación actual: Tu dominio no tiene página web activa</strong>
  Verificamos que el dominio <strong>${domain}</strong> existe en internet pero no tiene ningún sitio web publicado.
  Esto significa que cuando alguien te busca en Google, no te encuentra — y ese cliente va directo a tu competencia.
</div>

<div class="stats-row">
  <div class="stat-box">
    <div class="stat-value">70%</div>
    <div class="stat-label">de los clientes busca en Google antes de visitar un negocio</div>
  </div>
  <div class="stat-box">
    <div class="stat-value">88%</div>
    <div class="stat-label">de búsquedas locales en móvil generan una visita en 24 h</div>
  </div>
  <div class="stat-box">
    <div class="stat-value">3×</div>
    <div class="stat-label">más ventas tienen negocios con presencia digital vs sin ella</div>
  </div>
</div>

<div class="alert alert-purple">
  <strong>📋 Sobre esta propuesta</strong>
  Este documento describe todos los productos y servicios que ponemos a tu disposición. No necesitas contratarlos todos — te explicamos qué es cada cosa, para qué sirve y cuánto cuesta para que tú decidas qué necesitas en este momento.
</div>


<!-- ============================================================
     SECCIÓN 2: INFRAESTRUCTURA BASE (page break)
============================================================ -->
<div class="page-break"></div>

<div class="section-header">1. INFRAESTRUCTURA BASE — Lo que necesitas para existir en internet</div>
<div class="section-note">Estos son costos que pagas TÚ DIRECTAMENTE con el proveedor. Nosotros te asesoramos, configuramos todo y hacemos el proceso fácil.</div>

<table class="infra-table">
  <thead>
    <tr>
      <th>Servicio</th>
      <th>¿Qué es?</th>
      <th>Costo estimado</th>
      <th>¿Quién lo paga?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>🌐 Dominio web</strong><br><span class="who">ej: tunegocio.com</span></td>
      <td>La dirección de tu negocio en internet. Es lo que escriben tus clientes en el navegador para llegar a ti. Es tuyo para siempre mientras lo renueves.</td>
      <td><strong>~$15 USD/año</strong></td>
      <td><span class="client-badge badge-client">Tú lo pagas</span><br><span class="who">GoDaddy, Namecheap o Google Domains. Te ayudamos a registrarlo.</span></td>
    </tr>
    <tr>
      <td><strong>🖥️ Hosting web</strong><br><span class="who">servidor donde vive tu sitio</span></td>
      <td>Es el espacio en internet donde "vive" tu sitio web, disponible las 24 horas del día. Sin hosting, tu sitio no tiene dónde estar — como un negocio sin local físico.</td>
      <td><strong>$10–20 USD/mes</strong></td>
      <td><span class="client-badge badge-client">Tú lo pagas</span><br><span class="who">SiteGround, Hostinger o similar. Te ayudamos a elegir el plan correcto.</span></td>
    </tr>
    <tr>
      <td><strong>🔒 Certificado SSL</strong><br><span class="who">el candado "https://"</span></td>
      <td>Es el candado de seguridad que aparece en la barra del navegador. Cifra los datos de tus visitantes y le indica a Google que tu sitio es seguro. Sin él, Google lo marca como "No seguro".</td>
      <td><strong>Incluido con hosting</strong></td>
      <td><span class="client-badge badge-client">Incluido</span><br><span class="who">La mayoría de hostings modernos lo incluyen gratis con Let's Encrypt.</span></td>
    </tr>
    <tr>
      <td><strong>📧 Correo institucional</strong><br><span class="who">ej: ventas@tunegocio.com</span></td>
      <td>Un correo electrónico profesional con el nombre de tu empresa. En lugar de negocio@gmail.com, tendrías ventas@tunegocio.com. El 75% de los clientes confía más en un negocio con correo propio. Incluye Gmail, Google Drive, Google Meet y Calendar.</td>
      <td><strong>~$6 USD/cuenta/mes</strong></td>
      <td><span class="client-badge badge-client">Tú lo pagas</span><br><span class="who">Google Workspace. Nosotros configuramos todo: DNS, cuentas y acceso.</span></td>
    </tr>
    <tr>
      <td><strong>🛡️ Privacidad de dominio</strong><br><span class="who">protección WHOIS</span></td>
      <td>Oculta tu información personal (nombre, dirección, teléfono) del registro público de dominios. Sin esto, cualquier persona puede ver tus datos en internet al buscar quién registró tu dominio.</td>
      <td><strong>~$10 USD/año</strong></td>
      <td><span class="client-badge badge-client">Tú lo pagas</span><br><span class="who">Opcional pero recomendado. Disponible al registrar el dominio.</span></td>
    </tr>
  </tbody>
</table>

<div class="alert alert-green">
  <strong>✓ Resumen de costos de infraestructura base (estimado anual)</strong>
  Dominio ~$15/año + Hosting ~$180/año (promedio $15/mes) + Email (2 cuentas) ~$144/año = <strong>~$340 USD/año que pagas directamente a los proveedores.</strong> Echo Metrics no cobra por la infraestructura — solo por el trabajo de construcción, diseño y posicionamiento.
</div>


<!-- ============================================================
     SECCIÓN 3: SITIO WEB
============================================================ -->
<div class="page-break"></div>

<div class="section-header">2. SITIO WEB — Tu presencia digital profesional</div>
<div class="section-note">Lo que ven tus clientes cuando te buscan en internet. Echo Metrics diseña, programa y lanza tu sitio.</div>

<!-- Landing Page -->
<div class="product">
  <div class="product-top">
    <div class="product-left">
      <div class="product-icon">📄</div>
      <div class="product-name">Landing Page — Una Página Profesional</div>
      <div class="product-tag">Ideal para comenzar · La opción más rápida y económica</div>
    </div>
    <div class="product-right">
      <span class="product-price">$850 USD</span>
      <span class="product-billing">Pago único</span><br>
      <span class="product-us">~$3,500 EE.UU.</span>
    </div>
  </div>
  <span class="client-badge badge-us">Echo Metrics lo construye</span>
  <span class="client-badge badge-time" style="margin-left:6px;">⏱ 7–10 días hábiles</span>
  <div class="field-label">¿Qué es?</div>
  <p>Una sola página web que muestra todo lo importante de tu negocio: quiénes son, qué ofrecen, sus horarios, dónde están y cómo contactarlos. Es el equivalente digital a un flyer profesional, pero que Google puede encontrar y mostrar a miles de personas.</p>
  <div class="field-label">¿Para qué sirve?</div>
  <p>Para tener presencia digital de inmediato. Tus clientes te encuentran en Google, ven tu información actualizada, te llaman o te envían un mensaje directamente desde su teléfono.</p>
  <hr>
  <div class="field-label">¿Qué incluye?</div>
  <ul>
    <li>Diseño profesional adaptado a la identidad de tu marca</li>
    <li>Versión móvil optimizada (más del 70% de visitas son desde teléfonos)</li>
    <li>Sección de inicio, servicios/menú, horarios y contacto</li>
    <li>Mapa interactivo de Google Maps integrado</li>
    <li>Formulario de contacto directo</li>
    <li>SEO básico: título, meta descripción y palabras clave locales</li>
    <li>Velocidad de carga optimizada (puntaje Google PageSpeed > 80)</li>
    <li>1 ronda de revisiones y ajustes incluida</li>
  </ul>
</div>

<!-- Sitio Web Completo -->
<div class="product">
  <div class="product-top">
    <div class="product-left">
      <div class="product-icon">🌐</div>
      <div class="product-name">Sitio Web Completo — 3 a 5 Páginas</div>
      <div class="product-tag">Para negocios que quieren más detalle y secciones separadas</div>
    </div>
    <div class="product-right">
      <span class="product-price">$1,500 USD</span>
      <span class="product-billing">Pago único</span><br>
      <span class="product-us">~$6,500 EE.UU.</span>
    </div>
  </div>
  <span class="client-badge badge-us">Echo Metrics lo construye</span>
  <span class="client-badge badge-time" style="margin-left:6px;">⏱ 12–18 días hábiles</span>
  <div class="field-label">¿Qué es?</div>
  <p>Un sitio web completo con varias páginas independientes: inicio, menú o servicios detallados, galería de fotos, sobre nosotros, y contacto. Da una imagen más profesional y permite más contenido organizado.</p>
  <div class="field-label">¿Para qué sirve?</div>
  <p>Para negocios que necesitan mostrar más información, tener una galería visual completa o manejar múltiples productos o servicios con detalle. También mejora significativamente el posicionamiento en Google.</p>
  <hr>
  <div class="field-label">¿Qué incluye?</div>
  <ul>
    <li>Todo lo de la Landing Page</li>
    <li>Hasta 5 páginas: inicio, menú/servicios, galería, nosotros, contacto</li>
    <li>Galería de fotos profesional con lightbox (clic para ver en grande)</li>
    <li>Menú digital interactivo con categorías y fotos de platillos</li>
    <li>Sección de reseñas o testimoniales de clientes</li>
    <li>Integración con redes sociales (Instagram, Facebook)</li>
    <li>3 rondas de revisiones y ajustes incluidas</li>
  </ul>
</div>

<!-- Sitio Corporativo Premium -->
<div class="product">
  <div class="product-top">
    <div class="product-left">
      <div class="product-icon">🏢</div>
      <div class="product-name">Sitio Web Corporativo con Reservaciones</div>
      <div class="product-tag">La solución más completa · Reservas online + todo integrado</div>
    </div>
    <div class="product-right">
      <span class="product-price">$2,500 USD</span>
      <span class="product-billing">Pago único</span><br>
      <span class="product-us">~$10,000 EE.UU.</span>
    </div>
  </div>
  <span class="client-badge badge-us">Echo Metrics lo construye</span>
  <span class="client-badge badge-time" style="margin-left:6px;">⏱ 21–30 días hábiles</span>
  <div class="field-label">¿Qué es?</div>
  <p>Un sitio web corporativo de nivel profesional con todas las funcionalidades que necesita un restaurante moderno: sistema de reservaciones en línea, integración con Google Maps, menú digital actualizable por ti mismo y todo optimizado para SEO avanzado.</p>
  <div class="field-label">¿Para qué sirve?</div>
  <p>Para restaurantes que quieren automatizar reservaciones, eliminar llamadas de "¿tienen mesa para 4?", aparecer en el Local Pack de Google y tener una presencia digital que compita con las cadenas grandes.</p>
  <hr>
  <div class="field-label">¿Qué incluye?</div>
  <ul>
    <li>Todo lo del Sitio Web Completo</li>
    <li>Sistema de reservaciones online (clientes reservan sin llamar)</li>
    <li>Panel de administración: tú mismo actualizas el menú y precios</li>
    <li>Menú digital con fotos, precios y disponibilidad</li>
    <li>Integración con WhatsApp Business para pedidos</li>
    <li>SEO avanzado: Schema Markup, Core Web Vitals y velocidad premium</li>
    <li>Google Business Profile verificado y optimizado</li>
    <li>5 rondas de revisiones incluidas</li>
  </ul>
</div>


<!-- ============================================================
     SECCIÓN 4: BLOG Y CONTENIDO (page break)
============================================================ -->
<div class="page-break"></div>

<div class="section-header">3. BLOG Y CONTENIDO — Atrae clientes con información útil</div>
<div class="section-note">El contenido de calidad es la estrategia de posicionamiento más poderosa a largo plazo. Cada artículo es una puerta de entrada desde Google.</div>

<!-- Blog setup -->
<div class="product">
  <div class="product-top">
    <div class="product-left">
      <div class="product-icon">📝</div>
      <div class="product-name">Configuración de Blog</div>
      <div class="product-tag">La infraestructura para publicar artículos en tu sitio web</div>
    </div>
    <div class="product-right">
      <span class="product-price">$350 USD</span>
      <span class="product-billing">Pago único</span><br>
      <span class="product-us">~$1,200 EE.UU.</span>
    </div>
  </div>
  <span class="client-badge badge-us">Echo Metrics lo configura</span>
  <span class="client-badge badge-time" style="margin-left:6px;">⏱ 3–5 días hábiles</span>
  <div class="field-label">¿Qué es?</div>
  <p>Una sección en tu sitio web donde puedes publicar artículos, noticias, recetas, tips o cualquier información relevante para tus clientes. El blog es la herramienta más efectiva para que Google te muestre a personas que buscan temas relacionados con tu negocio.</p>
  <div class="field-label">¿Para qué sirve?</div>
  <p>Cada artículo que publicas es una oportunidad de aparecer en Google para una búsqueda diferente. Un restaurante italiano con un blog que publica "la mejor pasta carbonara de la ciudad" puede aparecer en resultados de búsqueda de personas que buscan exactamente eso.</p>
  <hr>
  <div class="field-label">¿Qué incluye?</div>
  <ul>
    <li>Diseño del blog integrado con la estética de tu sitio web</li>
    <li>Sistema de categorías y etiquetas para organizar el contenido</li>
    <li>Buscador interno para que tus visitantes encuentren artículos</li>
    <li>Optimización SEO automática por artículo</li>
    <li>Compartir en redes sociales con un clic</li>
    <li>Página de archivo y listado de artículos recientes</li>
    <li>Capacitación de 30 min para que tú mismo puedas publicar</li>
  </ul>
</div>

<!-- Artículos individuales -->
<div class="product">
  <div class="product-top">
    <div class="product-left">
      <div class="product-icon">✍️</div>
      <div class="product-name">Redacción de Artículo de Blog</div>
      <div class="product-tag">Artículos escritos por expertos, optimizados para Google</div>
    </div>
    <div class="product-right">
      <span class="product-price">$80 USD</span>
      <span class="product-billing">por artículo</span><br>
      <span class="product-us">~$300 EE.UU.</span>
    </div>
  </div>
  <span class="client-badge badge-us">Echo Metrics lo redacta y publica</span>
  <div class="field-label">¿Qué es?</div>
  <p>Un artículo de blog profesional de 600–1,000 palabras, escrito en lenguaje natural y optimizado para aparecer en los primeros resultados de Google. No es contenido genérico — investigamos las palabras clave específicas de tu ciudad e industria.</p>
  <div class="field-label">¿Para qué sirve?</div>
  <p>Cada artículo ataca una búsqueda específica. Si un cliente busca "mejores tacos en [tu ciudad]" y tienes un artículo sobre eso, Google puede mostrarte en los primeros resultados — sin pagar publicidad.</p>
  <hr>
  <div class="field-label">¿Qué incluye?</div>
  <ul>
    <li>Investigación de palabras clave relevantes para tu nicho y ciudad</li>
    <li>Redacción profesional de 600–1,000 palabras</li>
    <li>Título y meta descripción optimizados para Google</li>
    <li>Estructura con encabezados (H1, H2, H3) para facilitar lectura</li>
    <li>Imagen de portada incluida (banco de imágenes premium)</li>
    <li>Publicación en tu sitio web con formato correcto</li>
  </ul>
</div>

<!-- Paquete mensual blog -->
<div class="product">
  <div class="product-top">
    <div class="product-left">
      <div class="product-icon">📅</div>
      <div class="product-name">Paquete Blog Mensual — 4 Artículos</div>
      <div class="product-tag">Contenido constante = posicionamiento creciente</div>
    </div>
    <div class="product-right">
      <span class="product-price">$280 USD</span>
      <span class="product-billing">/mes</span><br>
      <span class="product-us">~$1,200 EE.UU.</span>
    </div>
  </div>
  <span class="client-badge badge-us">1 artículo por semana</span>
  <div class="field-label">¿Qué es?</div>
  <p>Un plan mensual donde publicamos 4 artículos de blog por mes (uno por semana). Google favorece sitios que actualizan su contenido con regularidad — un blog activo es señal de relevancia y frescura para el algoritmo.</p>
  <hr>
  <div class="field-label">¿Qué incluye?</div>
  <ul>
    <li>4 artículos completos por mes (todo lo del paquete individual)</li>
    <li>Calendario editorial mensual con temas aprobados por ti</li>
    <li>Reporte mensual de tráfico del blog</li>
    <li>Ahorro del 12% vs artículos individuales</li>
  </ul>
</div>


<!-- ============================================================
     SECCIÓN 5: NEWSLETTER
============================================================ -->
<div class="section-header">4. EMAIL MARKETING — Comunícate directo con tus clientes</div>
<div class="section-note">El email marketing tiene un retorno de inversión de $36 por cada $1 gastado. Es la forma más directa de llegar a tus clientes sin depender de algoritmos.</div>

<!-- Newsletter setup -->
<div class="product">
  <div class="product-top">
    <div class="product-left">
      <div class="product-icon">📨</div>
      <div class="product-name">Configuración de Newsletter</div>
      <div class="product-tag">Todo listo para empezar a enviar correos a tus suscriptores</div>
    </div>
    <div class="product-right">
      <span class="product-price">$250 USD</span>
      <span class="product-billing">Pago único</span><br>
      <span class="product-us">~$900 EE.UU.</span>
    </div>
  </div>
  <span class="client-badge badge-us">Echo Metrics lo configura</span>
  <span class="client-badge badge-time" style="margin-left:6px;">⏱ 3–5 días hábiles</span>
  <div class="field-label">¿Qué es?</div>
  <p>Un sistema de email marketing donde tus clientes se suscriben voluntariamente para recibir tus noticias, promociones y novedades directamente en su correo. A diferencia de las redes sociales, los emails llegan al 100% de tus suscriptores — sin que el algoritmo decida quién los ve.</p>
  <div class="field-label">¿Para qué sirve?</div>
  <p>Para fidelizar a tus clientes actuales, anunciar promociones especiales, lanzar nuevos productos o servicios, y recuperar clientes que no han visitado en mucho tiempo. Un restaurante que envía "descuento del 20% este fin de semana" a 500 suscriptores puede llenar el local.</p>
  <hr>
  <div class="field-label">¿Qué incluye?</div>
  <ul>
    <li>Configuración de plataforma de email marketing (Mailchimp o Brevo)</li>
    <li>Diseño de template (plantilla) con tu marca: logo, colores, tipografía</li>
    <li>Formulario de suscripción integrado en tu sitio web</li>
    <li>Automatización de bienvenida para nuevos suscriptores</li>
    <li>Segmentación básica de lista de contactos</li>
    <li>Integración con tu dominio para envíos profesionales</li>
  </ul>
</div>

<!-- Gestión newsletter mensual -->
<div class="product">
  <div class="product-top">
    <div class="product-left">
      <div class="product-icon">📤</div>
      <div class="product-name">Gestión de Newsletter Mensual</div>
      <div class="product-tag">Nosotros redactamos y enviamos por ti</div>
    </div>
    <div class="product-right">
      <span class="product-price">$200 USD</span>
      <span class="product-billing">/mes · 1 envío</span>
    </div>
  </div>
  <span class="client-badge badge-us">Gestión completa por Echo Metrics</span>
  <div class="field-label">¿Qué incluye?</div>
  <ul>
    <li>Redacción del contenido del newsletter (temas que tú apruebas)</li>
    <li>Diseño visual con tu marca</li>
    <li>Envío al 100% de tu lista de suscriptores</li>
    <li>Reporte mensual: aperturas, clics y bajas</li>
    <li>Prueba A/B de asuntos para mejorar tasa de apertura</li>
  </ul>
</div>


<!-- ============================================================
     SECCIÓN 6: SEO Y VISIBILIDAD (page break)
============================================================ -->
<div class="page-break"></div>

<div class="section-header">5. SEO Y VISIBILIDAD EN GOOGLE — Que te encuentren primero</div>
<div class="section-note">SEO significa "Search Engine Optimization" — optimización para motores de búsqueda. Es el conjunto de técnicas que hacen que Google te muestre antes que a tu competencia.</div>

<!-- SEO On-Page -->
<div class="product">
  <div class="product-top">
    <div class="product-left">
      <div class="product-icon">🔍</div>
      <div class="product-name">SEO On-Page Completo</div>
      <div class="product-tag">Optimización interna de tu sitio web para Google</div>
    </div>
    <div class="product-right">
      <span class="product-price">$315 USD</span>
      <span class="product-billing">Pago único</span><br>
      <span class="product-us">~$1,100 EE.UU.</span>
    </div>
  </div>
  <span class="client-badge badge-us">Echo Metrics lo implementa</span>
  <div class="field-label">¿Qué es?</div>
  <p>Optimización de todos los elementos dentro de tu sitio web que Google usa para decidir si te muestra o no: títulos de páginas, descripciones, velocidad de carga, estructura de encabezados, palabras clave y más.</p>
  <div class="field-label">¿Para qué sirve?</div>
  <p>Sin SEO on-page, tu sitio puede existir en internet pero Google no sabe exactamente qué ofreces ni para qué ciudad. Con SEO on-page, cuando alguien busca "restaurante [tipo] en [ciudad]", Google sabe que eres la respuesta correcta.</p>
  <hr>
  <div class="field-label">¿Qué incluye?</div>
  <ul>
    <li>Investigación de palabras clave locales de tu nicho</li>
    <li>Optimización de títulos y meta descripciones de todas las páginas</li>
    <li>Estructura de encabezados (H1, H2, H3) optimizada</li>
    <li>Textos alternativos (ALT) en todas las imágenes</li>
    <li>URLs amigables para Google y para humanos</li>
    <li>Mapa del sitio (sitemap.xml) y robots.txt</li>
    <li>Reporte final con puntuación antes/después</li>
  </ul>
</div>

<!-- Google Business + SEO Local -->
<div class="product">
  <div class="product-top">
    <div class="product-left">
      <div class="product-icon">📍</div>
      <div class="product-name">Google Business Profile + SEO Local</div>
      <div class="product-tag">Aparecer en Google Maps y en búsquedas locales</div>
    </div>
    <div class="product-right">
      <span class="product-price">$450 USD</span>
      <span class="product-billing">Pago único</span><br>
      <span class="product-us">~$1,500 EE.UU.</span>
    </div>
  </div>
  <span class="client-badge badge-us">Echo Metrics lo configura</span>
  <div class="field-label">¿Qué es?</div>
  <p>Google Business Profile es la ficha de tu negocio en Google Maps — la tarjeta de presentación que aparece cuando alguien busca tu negocio o negocios similares en su zona. SEO local hace que aparezcas en el "Local Pack" (los 3 resultados del mapa que Google muestra primero).</p>
  <div class="field-label">¿Para qué sirve?</div>
  <p>Los restaurantes y negocios locales con Google Business optimizado reciben 42% más llamadas, 35% más visitas y aparecen en las búsquedas de "restaurante cerca de mí" — que son las más rentables porque el cliente ya está listo para ir.</p>
  <hr>
  <div class="field-label">¿Qué incluye?</div>
  <ul>
    <li>Reclamación y verificación de tu perfil de Google Business</li>
    <li>Optimización completa: nombre, categorías, descripción con palabras clave</li>
    <li>Subida de fotos profesionales de tu negocio</li>
    <li>Configuración de horarios, atributos y servicios</li>
    <li>Respuesta a las primeras 10 reseñas existentes</li>
    <li>Estrategia para obtener más reseñas de 5 estrellas</li>
    <li>Consistencia NAP (nombre, dirección, teléfono) en directorios digitales</li>
  </ul>
</div>

<!-- Schema Markup -->
<div class="product">
  <div class="product-top">
    <div class="product-left">
      <div class="product-icon">🔖</div>
      <div class="product-name">Schema Markup — Datos Estructurados</div>
      <div class="product-tag">Que Google muestre tu horario y menú directamente en resultados</div>
    </div>
    <div class="product-right">
      <span class="product-price">$225 USD</span>
      <span class="product-billing">Pago único</span><br>
      <span class="product-us">~$800 EE.UU.</span>
    </div>
  </div>
  <span class="client-badge badge-us">Echo Metrics lo implementa</span>
  <div class="field-label">¿Qué es?</div>
  <p>Schema Markup es un código especial que le dice a Google exactamente qué tipo de negocio eres, cuáles son tus horarios, tu dirección, tu tipo de cocina y más. Cuando Google entiende esto, puede mostrar esa información directamente en los resultados de búsqueda — sin que el usuario tenga que entrar a tu sitio.</p>
  <div class="field-label">¿Para qué sirve?</div>
  <p>Para aparecer con "Rich Results" en Google — esos resultados enriquecidos con horarios, estrellas de reseñas y más información visible. Los sitios con Schema tienen hasta 30% más clics en Google que los que no lo tienen.</p>
  <hr>
  <div class="field-label">¿Qué incluye?</div>
  <ul>
    <li>Schema de Restaurante/Negocio Local (dirección, horarios, teléfono)</li>
    <li>Schema de Menú con categorías y platillos</li>
    <li>Schema de Reseñas y Calificaciones</li>
    <li>Schema de Breadcrumbs para navegación</li>
    <li>Validación en Google Search Console</li>
  </ul>
</div>

<!-- Optimización de velocidad -->
<div class="product">
  <div class="product-top">
    <div class="product-left">
      <div class="product-icon">⚡</div>
      <div class="product-name">Optimización de Velocidad Web</div>
      <div class="product-tag">Sitio más rápido = más clientes · Google penaliza los lentos</div>
    </div>
    <div class="product-right">
      <span class="product-price">$360 USD</span>
      <span class="product-billing">Pago único</span><br>
      <span class="product-us">~$1,200 EE.UU.</span>
    </div>
  </div>
  <span class="client-badge badge-us">Echo Metrics lo optimiza</span>
  <div class="field-label">¿Qué es?</div>
  <p>Conjunto de optimizaciones técnicas que hacen que tu sitio web cargue más rápido. Google usa la velocidad de carga como factor de ranking — un sitio lento aparece más abajo en los resultados. Además, el 53% de los usuarios móviles abandona una página si tarda más de 3 segundos.</p>
  <hr>
  <div class="field-label">¿Qué incluye?</div>
  <ul>
    <li>Conversión de imágenes a formato WebP (hasta 35% más ligeras)</li>
    <li>Compresión y minificación de código CSS y JavaScript</li>
    <li>Configuración de caché del navegador</li>
    <li>Carga diferida de imágenes (lazy loading)</li>
    <li>Optimización de Core Web Vitals (métricas de Google)</li>
    <li>Reporte Google PageSpeed antes y después</li>
  </ul>
</div>


<!-- ============================================================
     SECCIÓN 7: REDES SOCIALES (page break)
============================================================ -->
<div class="page-break"></div>

<div class="section-header">6. REDES SOCIALES — Construye comunidad y atrae clientes</div>
<div class="section-note">Las redes sociales son la vitrina diaria de tu negocio. El contenido constante y de calidad convierte seguidores en clientes.</div>

<div class="social-addon">
  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:10px;">
    <div>
      <div class="social-title">📱 Gestión de Redes Sociales — Plan Base</div>
      <div style="font-size:8.5pt;color:#9d174d;margin-top:2px;">Instagram + Facebook · 3 publicaciones por semana</div>
    </div>
    <div style="text-align:right;flex-shrink:0;">
      <span class="social-price">$450 USD</span><span style="font-size:8.5pt;color:#888;">/mes</span><br>
      <span class="social-us">~$1,800 EE.UU.</span>
    </div>
  </div>
  <div class="field-label" style="color:#831843;">¿Qué es?</div>
  <p style="font-size:9.5pt;color:#6b21a8;">Gestionamos tus redes sociales de principio a fin: creamos el contenido visual, escribimos los textos, programamos las publicaciones y respondemos comentarios. Tú te enfocas en tu negocio; nosotros en hacer crecer tu presencia digital.</p>
  <div class="field-label" style="color:#831843;">¿Qué incluye?</div>
  <ul class="social">
    <li>12 publicaciones por mes (3 por semana) en Instagram y Facebook</li>
    <li>Diseño visual profesional alineado con tu identidad de marca</li>
    <li>Redacción de textos con hashtags estratégicos</li>
    <li>1 Story por semana con contenido de "detrás de cámaras"</li>
    <li>Respuesta a comentarios y mensajes directos (horario laboral)</li>
    <li>Reporte mensual de métricas: alcance, interacciones y nuevos seguidores</li>
  </ul>
</div>

<div class="product">
  <div class="product-top">
    <div class="product-left">
      <div class="product-icon">📊</div>
      <div class="product-name">Gestión de Redes Sociales — Plan Completo</div>
      <div class="product-tag">Instagram + Facebook + TikTok · Contenido diario + publicidad</div>
    </div>
    <div class="product-right">
      <span class="product-price">$750 USD</span>
      <span class="product-billing">/mes</span><br>
      <span class="product-us">~$3,000 EE.UU.</span>
    </div>
  </div>
  <div class="field-label">¿Qué incluye?</div>
  <ul>
    <li>Todo del Plan Base, más:</li>
    <li>Presencia en TikTok (1 video/semana)</li>
    <li>20 publicaciones al mes (5 por semana)</li>
    <li>Stories diarias en Instagram</li>
    <li>Gestión de publicidad pagada (Meta Ads) con presupuesto acordado</li>
    <li>Estrategia mensual de contenido y calendario editorial</li>
    <li>Video call mensual de revisión de resultados</li>
  </ul>
</div>


<!-- ============================================================
     SECCIÓN 8: PLANES MENSUALES TODO INCLUIDO (page break)
============================================================ -->
<div class="page-break"></div>

<div class="section-header">7. PLANES MENSUALES — Socio Digital Todo Incluido</div>
<div class="section-note">Si prefieres no pensar en servicios individuales, estos planes cubren todo lo que necesitas a un precio fijo mensual con un número garantizado de horas de trabajo.</div>

<div class="alert alert-purple">
  <strong>¿Cómo funcionan las horas?</strong>
  Cada mes tenemos un banco de horas dedicadas exclusivamente a tu negocio. Las usamos en lo que más necesites ese mes: actualizar el menú, crear artículos de blog, mejorar el SEO, responder reseñas, corregir errores — sin que tengas que estar al pendiente de los detalles técnicos.
</div>

<div class="plans-grid">

  <div class="plan-card">
    <div class="plan-name">STARTER</div>
    <div class="plan-price">$850</div>
    <div class="plan-hrs">/mes · 50 horas/mes</div>
    <ul class="includes plan-includes">
      <li>Construcción de Landing Page</li>
      <li>SEO on-page básico</li>
      <li>Google Business Profile</li>
      <li>Schema Markup</li>
      <li>Actualizaciones mensuales</li>
      <li>Soporte por WhatsApp</li>
      <li>Reporte mensual</li>
    </ul>
    <div class="plan-savings">Agencia EE.UU.: ~$3,200/mes · Ahorras 73%</div>
  </div>

  <div class="plan-card highlight">
    <div class="plan-name" style="color:#6c63ff;">PREMIUM</div>
    <span class="plan-badge pb-pop">⭐ Más popular</span>
    <div class="plan-price">$1,500</div>
    <div class="plan-hrs">/mes · 90 horas/mes</div>
    <ul class="includes plan-includes">
      <li>Todo del Starter</li>
      <li>Sitio web completo (multi-página)</li>
      <li>SEO on + off-page</li>
      <li>Google Ads básico incluido</li>
      <li>3 artículos de blog/mes</li>
      <li>Soporte prioritario &lt;4 h</li>
      <li>Reportes quincenales</li>
    </ul>
    <div class="plan-savings">Agencia EE.UU.: ~$5,200/mes · Ahorras 71%</div>
  </div>

  <div class="plan-card vip-card">
    <div class="plan-name" style="color:#92400e;">VIP</div>
    <span class="plan-badge pb-vip">🏆 Prioridad máxima</span>
    <div class="plan-price" style="color:#b45309;">$2,400</div>
    <div class="plan-hrs">/mes · 140 horas/mes</div>
    <ul class="includes plan-includes">
      <li>Todo del Premium</li>
      <li>Cola de trabajo prioritaria</li>
      <li>Gestor de cuenta dedicado</li>
      <li>Integración POS / reservas</li>
      <li>6 artículos de blog/mes</li>
      <li>Video call estratégica mensual</li>
      <li>Reportes semanales</li>
    </ul>
    <div class="plan-savings" style="color:#92400e;">Agencia EE.UU.: ~$8,000/mes · Ahorras 70%</div>
  </div>

</div>

<div style="margin:16px 0 10px;font-size:9.5pt;font-weight:700;color:#1a1a2e;">¿Qué tal agregar Redes Sociales a tu plan?</div>
<div class="alert alert-purple" style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
  <div>
    <strong>📱 Add-on Redes Sociales — se suma a cualquier plan</strong>
    Instagram + Facebook · 3 posts/semana · Stories semanales · Gestión de comentarios · Métricas mensuales
  </div>
  <div style="text-align:right;flex-shrink:0;">
    <span style="font-size:14pt;font-weight:900;color:#be185d;">+$450/mes</span><br>
    <span style="font-size:8pt;color:#c4b5fd;text-decoration:line-through;">~$1,800 EE.UU.</span>
  </div>
</div>


<!-- ============================================================
     SECCIÓN 9: TIMELINE
============================================================ -->
<div class="section-header">8. CRONOGRAMA — De cero a posicionado en 6 meses</div>
<div class="section-note">Así se ve el proceso desde que tomamos contacto hasta que empiezas a ver resultados reales.</div>

<div class="timeline">
  <div class="tl-item">
    <div class="tl-dot tl-purple">🚀</div>
    <div>
      <div class="tl-phase">SEMANA 1</div>
      <div class="tl-title">Kick-off y configuración técnica</div>
      <div class="tl-desc">Reunión inicial de 30 minutos. Recopilación de materiales (fotos, menú, logo). Registro/configuración de dominio y hosting. Creación de cuentas Google.</div>
    </div>
  </div>
  <div class="tl-item">
    <div class="tl-dot tl-purple">🎨</div>
    <div>
      <div class="tl-phase">SEMANAS 2–3</div>
      <div class="tl-title">Diseño y desarrollo del sitio web</div>
      <div class="tl-desc">Diseñamos la apariencia visual, programamos el sitio y configuramos todas las secciones. Tú puedes ver el avance en un entorno de prueba antes del lanzamiento.</div>
    </div>
  </div>
  <div class="tl-item">
    <div class="tl-dot tl-purple">✅</div>
    <div>
      <div class="tl-phase">SEMANA 4</div>
      <div class="tl-title">Revisiones finales y lanzamiento</div>
      <div class="tl-desc">Aplicas tus comentarios, hacemos los ajustes finales y lanzamos. Tu sitio ya está en vivo, indexable por Google y visible para todo el mundo.</div>
    </div>
  </div>
  <div class="tl-item">
    <div class="tl-dot tl-green">📍</div>
    <div>
      <div class="tl-phase green-phase">MES 2</div>
      <div class="tl-title">Google Business verificado + SEO activo</div>
      <div class="tl-desc">Completamos la verificación de Google Business Profile, implementamos Schema Markup y configuramos SEO local. Google empieza a indexarte y posicionarte.</div>
    </div>
  </div>
  <div class="tl-item">
    <div class="tl-dot tl-green">📈</div>
    <div>
      <div class="tl-phase green-phase">MES 3–6</div>
      <div class="tl-title">Primeros resultados y crecimiento</div>
      <div class="tl-desc">Primeras posiciones en búsquedas locales. +40% de visibilidad en Google Maps. Tráfico orgánico estable y creciente. ROI positivo del trabajo realizado.</div>
    </div>
  </div>
</div>


<!-- ============================================================
     SECCIÓN 10: SIGUIENTE PASO
============================================================ -->
<div class="alert alert-green" style="margin-top:28px;">
  <strong>✓ Sin contratos a largo plazo · Sin compromisos ocultos</strong>
  Primer mes con garantía de satisfacción. Si no ves avances claros en los primeros 30 días de trabajo, te devolvemos el dinero. Solo necesitamos tu dominio, tus materiales y ganas de crecer.
</div>

<div style="text-align:center;margin:28px 0 20px;">
  <div style="font-size:13pt;font-weight:800;color:#1a1a2e;margin-bottom:8px;">¿Listo para comenzar?</div>
  <div style="font-size:9.5pt;color:#666;margin-bottom:16px;">Escríbenos hoy — respondemos en menos de 2 horas en horario laboral.</div>
  <div style="display:inline-block;background:#6c63ff;color:white;font-weight:800;font-size:11pt;padding:12px 30px;border-radius:8px;">
    💬 Telegram / WhatsApp — contacto inmediato
  </div>
</div>

<div class="doc-footer">
  <strong>Echo Metrics</strong> · Agencia de Marketing Digital &amp; Tecnología<br>
  ventas@echometrics.com · www.echometrics.com<br><br>
  Propuesta generada el ${date} · Precios en USD · Válida por 30 días<br>
  Precios de mercado EE.UU. basados en datos de Clutch.co y UpCity (2025)
</div>

</div>
</body>
</html>`
}
