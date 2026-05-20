const CATALOG = [
  {
    category: '🌐 Desarrollo Web',
    services: [
      { name: 'Landing Page (One-Pager)',        price: '$720' },
      { name: 'Web Restaurante Completa',        price: '$1,350' },
      { name: 'Migración de Plataforma CMS',     price: '$540' },
    ],
  },
  {
    category: '⚡ SEO Técnico',
    services: [
      { name: 'Aceleración de Carga Web',        price: '$360' },
      { name: 'Optimización de Imágenes',        price: '$180' },
      { name: 'Corrección On-Page',              price: '$315' },
      { name: 'Schema Markup',                   price: '$225' },
    ],
  },
  {
    category: '📍 SEO Local',
    services: [
      { name: 'Google Business Profile Setup',   price: '$450' },
      { name: 'NAP Syndication (Directorios)',    price: '$270' },
    ],
  },
  {
    category: '🍞 Toast POS',
    services: [
      { name: 'Pedidos en Línea Toast',          price: '$450' },
      { name: 'Sincronización Dinámica de Menú', price: '$360' },
      { name: 'Programa de Lealtad',             price: '$450' },
      { name: 'Marketing Automation Toast',      price: '$540' },
    ],
  },
  {
    category: '🔧 Consultoría CRM/ERP',
    services: [
      { name: 'Consultoría Medio Tiempo',        price: '$4,500/mes' },
      { name: 'Consultoría Tiempo Completo',     price: '$6,400/mes' },
    ],
  },
]

export default function CatalogSection() {
  return (
    <section className="py-24 px-4">
      <div className="mx-auto max-w-5xl">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
            Todos nuestros servicios
          </h2>
          <p className="text-white/50 text-lg max-w-xl mx-auto">
            Precios fijos, sin sorpresas. Sabemos lo que cuesta y te lo decimos desde el primer día.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {CATALOG.map(cat => (
            <div
              key={cat.category}
              className="rounded-2xl border border-white/10 bg-white/5 p-6 hover:border-[#6c63ff]/30 hover:bg-[#6c63ff]/5 transition-all"
            >
              <h3 className="text-white font-bold mb-4 text-sm">{cat.category}</h3>
              <div className="space-y-3">
                {cat.services.map(svc => (
                  <div key={svc.name} className="flex items-center justify-between gap-2">
                    <span className="text-white/60 text-sm">{svc.name}</span>
                    <span className="text-[#6c63ff] font-bold text-sm whitespace-nowrap">
                      {svc.price}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <p className="text-center text-white/30 text-sm mt-10">
          Todos los precios en USD · Pago via Stripe o PayPal
        </p>
      </div>
    </section>
  )
}
