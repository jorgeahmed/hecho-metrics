-- ============================================================
-- HECHO METRICS — Catálogo de Servicios completo
-- ============================================================

-- ============================================================
-- CATEGORÍA 1: Desarrollo y Estructura Web
-- ============================================================

insert into public.service_catalog
  (category, slug, name_es, name_en, activities_es, activities_en, price_usd, billing, sort_order)
values
(
  'web_dev',
  'landing-page-one-pager',
  'Landing Page de Entrada (One-Pager)',
  'Entry Landing Page (One-Pager)',
  'Diseño responsivo de una sola página, configuración de sección hero, integración de menú en texto/PDF, configuración de horarios, formulario de contacto y mapa incrustado.',
  'Single-page responsive design, hero section setup, basic text/PDF menu integration, working hours configuration, contact form, and embedded map.',
  720.00,
  'one_time',
  10
),
(
  'web_dev',
  'web-restaurante-completa',
  'Web de Restaurante Completa (Full Restaurant Website)',
  'Full Restaurant Website',
  'Desarrollo de sitio web multi-página, diseño de interfaz (UI), creación de páginas: inicio, nosotros, menú digital interactivo, galería de fotos y contacto/reservas.',
  'Multi-page website development, UI design, creation of pages: home, about us, interactive digital menu, photo gallery, and contact/reservations.',
  1350.00,
  'one_time',
  20
),
(
  'web_dev',
  'migracion-cms',
  'Migración de Plataforma CMS',
  'CMS Platform Migration',
  'Respaldo del sitio actual, transferencia de dominio, reconstrucción de arquitectura web en una plataforma moderna (ej. WordPress) asegurando que no haya pérdida de datos.',
  'Current site backup, domain transfer, web architecture rebuild on a modern platform (e.g., WordPress) ensuring zero data loss.',
  540.00,
  'one_time',
  30
);

-- Task templates para Landing Page
insert into public.task_templates (service_id, title, description, estimated_hours, sort_order)
select s.id, t.title, t.description, t.hours, t.ord
from public.service_catalog s,
(values
  ('Kickoff y briefing del cliente',       'Llamada inicial, recopilación de assets (logo, fotos, colores)', 1.0,  1),
  ('Diseño wireframe en Figma',            'Estructura visual de la página en desktop y móvil',             3.0,  2),
  ('Aprobación de diseño con cliente',     'Presentación y ajustes del wireframe',                          1.0,  3),
  ('Desarrollo frontend (HTML/CSS/JS)',    'Implementación del diseño responsivo',                          6.0,  4),
  ('Integración de formulario de contacto','Setup de formulario con notificación por email',                1.5,  5),
  ('Mapa incrustado y horarios',           'Google Maps embed + configuración de horarios',                 1.0,  6),
  ('Optimización SEO básica',             'Meta tags, título, descripción y alt texts',                    1.0,  7),
  ('QA en dispositivos',                  'Pruebas en móvil, tablet y desktop',                            2.0,  8),
  ('Entrega y capacitación',              'Publicación + guía básica de uso al cliente',                   1.0,  9)
) as t(title, description, hours, ord)
where s.slug = 'landing-page-one-pager';

-- Task templates para Web Completa
insert into public.task_templates (service_id, title, description, estimated_hours, sort_order)
select s.id, t.title, t.description, t.hours, t.ord
from public.service_catalog s,
(values
  ('Kickoff y briefing',                'Recopilación completa de assets y contenido',               2.0,  1),
  ('Diseño UI en Figma (todas las páginas)', 'Diseño de Home, Nosotros, Menú, Galería, Contacto', 10.0,  2),
  ('Aprobación de diseños',             'Presentación iterativa al cliente',                          2.0,  3),
  ('Desarrollo Home + Nosotros',        'Implementación de las primeras 2 páginas',                  8.0,  4),
  ('Desarrollo Menú digital interactivo','Sistema de menú filtrable por categoría',                  6.0,  5),
  ('Galería de fotos optimizada',       'Grid con lightbox y carga lazy',                            3.0,  6),
  ('Página Contacto + Reservaciones',   'Formulario avanzado con integración de calendario',         4.0,  7),
  ('Integración con redes sociales',    'Feeds de Instagram/Facebook embebidos',                     2.0,  8),
  ('SEO On-Page completo',             'Meta tags, Schema Restaurant, sitemap, robots.txt',           3.0,  9),
  ('QA completo multi-dispositivo',     'Pruebas en 5+ dispositivos y navegadores',                  4.0, 10),
  ('Entrega, capacitación y soporte',   '1 semana de soporte post-lanzamiento',                      2.0, 11)
) as t(title, description, hours, ord)
where s.slug = 'web-restaurante-completa';

-- Task templates para Migración CMS
insert into public.task_templates (service_id, title, description, estimated_hours, sort_order)
select s.id, t.title, t.description, t.hours, t.ord
from public.service_catalog s,
(values
  ('Auditoría del sitio actual',        'Inventario de páginas, contenido y funcionalidades',        2.0, 1),
  ('Respaldo completo del sitio',       'Backup de archivos y base de datos',                        1.5, 2),
  ('Setup del nuevo entorno',           'Instalación y configuración de WordPress/nueva plataforma', 2.0, 3),
  ('Migración de contenido',            'Transferencia de textos, imágenes y páginas',               5.0, 4),
  ('Configuración de dominio y DNS',    'Apuntar dominio al nuevo hosting',                          1.0, 5),
  ('Pruebas de redirecciones 301',      'Mantener SEO con redirects correctos',                      2.0, 6),
  ('QA post-migración',                 'Verificar que todo funcione correctamente',                  3.0, 7),
  ('Entrega y documentación',           'Manual de administración del nuevo CMS',                    1.5, 8)
) as t(title, description, hours, ord)
where s.slug = 'migracion-cms';

-- ============================================================
-- CATEGORÍA 2: SEO Técnico y Rendimiento
-- ============================================================

insert into public.service_catalog
  (category, slug, name_es, name_en, activities_es, activities_en, price_usd, billing, sort_order)
values
(
  'technical_seo',
  'speed-boost',
  'Aceleración de Carga Web (Speed Boost)',
  'Website Speed Boost',
  'Minificación de código CSS/JS, configuración de caché del servidor, y optimización de base de datos para mejorar la puntuación en Google PageSpeed.',
  'CSS/JS code minification, server cache configuration, and database optimization to improve Google PageSpeed score.',
  360.00,
  'one_time',
  10
),
(
  'technical_seo',
  'image-optimization',
  'Optimización Masiva de Imágenes',
  'Bulk Image Optimization',
  'Conversión de imágenes a formato WebP de nueva generación, redimensionamiento masivo y compresión sin pérdida de calidad visual.',
  'Bulk image conversion to next-gen WebP format, mass resizing, and lossless compression to maintain visual quality.',
  180.00,
  'one_time',
  20
),
(
  'technical_seo',
  'on-page-structure-fix',
  'Corrección de Estructura On-Page',
  'On-Page Structure Fix',
  'Auditoría y corrección de etiquetas de encabezado (H1-H3), redacción de meta descripciones SEO, y reparación de enlaces rotos (errores 404).',
  'Heading tags (H1-H3) audit and correction, SEO meta description copywriting, and broken links (404 errors) repair.',
  315.00,
  'one_time',
  30
),
(
  'technical_seo',
  'schema-markup',
  'Implementación Schema Markup',
  'Schema Markup Setup',
  'Inserción de código JSON-LD en la web para estructurar datos del menú, reseñas locales y precios para los motores de búsqueda.',
  'JSON-LD code insertion into the website to structure menu data, local reviews, and pricing for search engines.',
  225.00,
  'one_time',
  40
);

-- Task templates SEO Técnico
insert into public.task_templates (service_id, title, description, estimated_hours, sort_order)
select s.id, t.title, t.description, t.hours, t.ord
from public.service_catalog s,
(values
  ('Auditoría PageSpeed inicial',      'Correr Google PageSpeed y registrar score base',              0.5, 1),
  ('Minificación CSS/JS',             'Herramientas de minificación y bundling',                      2.0, 2),
  ('Configuración de caché servidor', 'Configurar headers de caché y CDN si aplica',                  1.5, 3),
  ('Optimización de base de datos',   'Limpieza de tablas wp_options, revisiones, etc.',              1.0, 4),
  ('Verificación final PageSpeed',    'Comparar score antes/después y documentar mejora',             0.5, 5)
) as t(title, description, hours, ord)
where s.slug = 'speed-boost';

insert into public.task_templates (service_id, title, description, estimated_hours, sort_order)
select s.id, t.title, t.description, t.hours, t.ord
from public.service_catalog s,
(values
  ('Inventario de imágenes',          'Listar todas las imágenes del sitio y tamaños',                1.0, 1),
  ('Conversión masiva a WebP',        'Batch conversion usando Sharp o Squoosh CLI',                  2.0, 2),
  ('Actualización de references',     'Actualizar src en HTML/CSS con nuevas rutas',                  1.5, 3),
  ('Verificación visual QA',          'Confirmar que ninguna imagen perdió calidad',                  1.0, 4)
) as t(title, description, hours, ord)
where s.slug = 'image-optimization';

-- ============================================================
-- CATEGORÍA 3: SEO Local
-- ============================================================

insert into public.service_catalog
  (category, slug, name_es, name_en, activities_es, activities_en, price_usd, billing, sort_order)
values
(
  'local_seo',
  'google-business-setup',
  'Auditoría y Setup de Google Maps (Google Business Profile)',
  'Google Business Profile Setup & Audit',
  'Reclamo y verificación del perfil, actualización de datos (Nombre, Dirección, Teléfono, Horarios), y carga de hasta 10 fotos optimizadas y geo-etiquetadas.',
  'Profile claiming and verification, data update (Name, Address, Phone, Hours), and upload of up to 10 optimized and geo-tagged photos.',
  450.00,
  'one_time',
  10
),
(
  'local_seo',
  'nap-syndication',
  'Sindicación de Directorios (NAP Syndication)',
  'Local Directory NAP Syndication',
  'Estandarización de la información del negocio (NAP) a través de los principales directorios locales: Yelp, TripAdvisor, Foursquare, Apple Maps.',
  'Standardization of business information (NAP) across major local directories: Yelp, TripAdvisor, Foursquare, Apple Maps.',
  270.00,
  'one_time',
  20
);

-- ============================================================
-- CATEGORÍA 4: Integraciones Toast POS
-- ============================================================

insert into public.service_catalog
  (category, slug, name_es, name_en, activities_es, activities_en, price_usd, billing, sort_order)
values
(
  'toast_pos',
  'toast-online-ordering',
  'Integración de Pedidos en Línea Toast',
  'Toast Online Ordering Setup',
  'Vinculación del módulo de pedidos de Toast con el sitio web principal, diseño de botones de llamada a la acción (CTA) y personalización visual de la página de pago.',
  'Linking the Toast ordering module with the main website, CTA button design, and visual customization of the checkout page.',
  450.00,
  'one_time',
  10
),
(
  'toast_pos',
  'toast-menu-sync',
  'Sincronización Dinámica de Menú Toast',
  'Toast Dynamic Menu Sync',
  'Configuración técnica (vía API o iFrame) para asegurar que los cambios de menú/precios en el hardware físico de Toast se reflejen automáticamente en la web.',
  'Technical configuration (via API or iFrame) to ensure menu/pricing changes on physical Toast hardware automatically reflect on the website.',
  360.00,
  'one_time',
  20
),
(
  'toast_pos',
  'toast-loyalty-lead-capture',
  'Programa de Lealtad y Captura de Leads Toast',
  'Toast Loyalty & Lead Capture Setup',
  'Configuración de reglas de recompensas en el sistema Toast, creación de la página de registro en la web e integración de un pop-up para capturar correos.',
  'Setup of reward rules within the Toast system, creation of the sign-up page on the website, and pop-up integration for email capture.',
  450.00,
  'one_time',
  30
),
(
  'toast_pos',
  'toast-marketing-automation',
  'Automatización de Marketing Toast',
  'Toast Marketing Automation',
  'Diseño de 3 plantillas de correo electrónico profesionales dentro del módulo Toast Marketing y configuración de disparadores automáticos (ej. cumpleaños, clientes inactivos).',
  'Design of 3 professional email templates within the Toast Marketing module and setup of automated triggers (e.g., birthdays, lapsed customers).',
  540.00,
  'one_time',
  40
);

-- ============================================================
-- CATEGORÍA 5: Consultoría CRM/ERP
-- ============================================================

insert into public.service_catalog
  (category, slug, name_es, name_en, activities_es, activities_en, price_usd, billing, hours_monthly, hours_weekly, sort_order)
values
(
  'crm_erp',
  'consultoria-medio-tiempo',
  'Consultoría Operativa - Medio Tiempo (25 hrs/semana)',
  'Part-Time Operational Consulting (25 hrs/week)',
  'Levantamiento de requerimientos, mapeo de procesos operativos del restaurante. Configuración inicial del CRM para ventas/eventos y ERP para inventario/nómina. Migración de bases de datos existentes, creación de flujos de automatización básicos y 2 sesiones de capacitación mensual para el personal.',
  'Requirements gathering, restaurant operational process mapping. Initial CRM setup for sales/events and ERP for inventory/payroll. Existing database migration, creation of basic automation workflows, and 2 monthly training sessions for staff.',
  4500.00,
  'monthly_retainer',
  100,
  25,
  10
),
(
  'crm_erp',
  'consultoria-tiempo-completo',
  'Consultoría Operativa - Tiempo Completo (40 hrs/semana)',
  'Full-Time Operational Consulting (40 hrs/week)',
  'Integración profunda (dedicación exclusiva). Desarrollo de automatizaciones complejas entre el CRM, el ERP y Toast POS. Creación de dashboards de Business Intelligence (BI) en tiempo real, gestión de proveedores dentro del ERP, auditoría de procesos semanales y soporte técnico prioritario de lunes a viernes.',
  'Deep integration (exclusive dedication). Development of complex automations between CRM, ERP, and Toast POS. Creation of real-time Business Intelligence (BI) dashboards, vendor management within the ERP, weekly process audits, and priority technical support Monday through Friday.',
  6400.00,
  'monthly_retainer',
  160,
  40,
  20
);
