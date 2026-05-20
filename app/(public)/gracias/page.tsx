import Link from 'next/link'

export default function GraciasPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-6">🎉</div>
        <h1 className="text-3xl font-black text-white mb-3">¡Pago confirmado!</h1>
        <p className="text-white/50 mb-8">
          Tu proyecto está siendo configurado. En los próximos minutos recibirás
          un mensaje de nuestro equipo por Telegram con los próximos pasos.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[#6c63ff] hover:text-white transition-colors"
        >
          ← Volver al inicio
        </Link>
      </div>
    </div>
  )
}
