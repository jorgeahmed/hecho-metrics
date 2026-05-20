import { redirect } from 'next/navigation'
import { getDevSession } from '@/lib/dev/session'
import DevQuickLogin from '@/components/dev/DevQuickLogin'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Acceso Dev — Echo Metrics' }

const ERROR_MSGS: Record<string, string> = {
  expired: 'El link expiró o ya fue usado. Pide uno nuevo con /acceder en el bot.',
  invalid:  'Link inválido. Pide uno nuevo con /acceder en el bot.',
  session:  'Error al crear sesión. Intenta de nuevo.',
}

export default async function DevAuthPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>
}) {
  const { token, error } = await searchParams

  // Si ya hay sesión → dashboard
  const session = await getDevSession()
  if (session) redirect('/dev/dashboard')

  // Si viene con token → verificar vía API route (redirect)
  if (token) {
    redirect(`/api/dev/auth/verify?token=${token}`)
  }

  return (
    <div className="min-h-screen bg-[#0d0d1a] flex items-center justify-center px-4">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-10">
          <p className="text-2xl font-black">
            Echo<span className="text-[#6c63ff]">Metrics</span>
          </p>
          <p className="text-white/30 text-sm mt-1">Portal de Desarrolladores</p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8">
          <div className="text-center mb-8">
            <div className="text-5xl mb-4">🤖</div>
            <h1 className="text-white font-bold text-xl mb-2">Accede con Telegram</h1>
            <p className="text-white/40 text-sm leading-relaxed">
              El acceso es por el bot — sin contraseñas.
              Escríbele al bot y te mandará un link de acceso automáticamente.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-400 text-sm text-center mb-6">
              {ERROR_MSGS[error] ?? 'Ocurrió un error. Intenta de nuevo.'}
            </div>
          )}

          {/* Steps */}
          <div className="space-y-3 mb-8">
            {[
              { n: '1', text: 'Abre el bot de Echo Metrics en Telegram' },
              { n: '2', text: 'Escribe el comando /acceder' },
              { n: '3', text: 'Da clic en el link que te mande el bot' },
            ].map(step => (
              <div key={step.n} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#6c63ff]/20 border border-[#6c63ff]/40 text-[#6c63ff] text-xs font-black flex items-center justify-center flex-shrink-0 mt-0.5">
                  {step.n}
                </span>
                <p className="text-white/60 text-sm leading-relaxed">{step.text}</p>
              </div>
            ))}
          </div>

          <a
            href="https://t.me/EchoMx_Bot?start=acceder"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full rounded-xl bg-[#6c63ff] hover:bg-[#5b52e8] transition-all py-3.5 text-white font-bold text-sm shadow-lg shadow-[#6c63ff]/20"
          >
            ✈️ Abrir @EchoMx_Bot en Telegram
          </a>

          <p className="text-center text-white/20 text-xs mt-4">
            ¿No estás registrado? Ve a{' '}
            <a href="/#desarrolladores" className="text-[#6c63ff]/60 hover:text-[#6c63ff] transition-colors">
              echometrics.com/#desarrolladores
            </a>
          </p>
        </div>

        {/* Login rápido — solo en desarrollo */}
        {process.env.NODE_ENV === 'development' && <DevQuickLogin />}
      </div>
    </div>
  )
}
