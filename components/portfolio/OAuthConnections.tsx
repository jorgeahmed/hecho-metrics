'use client'

import { useState } from 'react'
import type { OAuthConnection } from '@/lib/oauth/tokens'

const PLATFORMS: {
  id:          'github' | 'gitlab' | 'linkedin'
  label:       string
  icon:        string
  color:       string
  border:      string
  description: string
}[] = [
  {
    id:          'github',
    label:       'GitHub',
    icon:        '🐙',
    color:       'text-white',
    border:      'border-white/20',
    description: 'Repos públicos y privados, contribuciones, organizaciones',
  },
  {
    id:          'gitlab',
    label:       'GitLab',
    icon:        '🦊',
    color:       'text-orange-300',
    border:      'border-orange-500/30',
    description: 'Proyectos, merge requests, pipelines',
  },
  {
    id:          'linkedin',
    label:       'LinkedIn',
    icon:        '💼',
    color:       'text-blue-300',
    border:      'border-blue-500/30',
    description: 'Nombre, foto, headline y posición actual',
  },
]

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function OAuthConnections({
  initial,
  oauthSuccess,
  oauthError,
}: {
  initial:      OAuthConnection[]
  oauthSuccess: string | null
  oauthError:   string | null
}) {
  const [connections, setConnections] = useState<OAuthConnection[]>(initial)
  const [disconnecting, setDisconnecting] = useState<string | null>(null)

  const getConn = (id: string) => connections.find(c => c.platform === id) ?? null

  async function disconnect(platform: string) {
    if (!confirm(`¿Desconectar ${platform}? Los datos importados no se borran.`)) return
    setDisconnecting(platform)
    await fetch('/api/oauth/disconnect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ platform }),
    })
    setConnections(prev => prev.filter(c => c.platform !== platform))
    setDisconnecting(null)
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-white font-bold text-sm mb-0.5">Plataformas conectadas</h3>
        <p className="text-white/40 text-xs">
          Conecta tus cuentas para importar datos automáticamente a tu portafolio.
        </p>
      </div>

      {/* Feedback de OAuth redirect */}
      {oauthSuccess && (
        <div className="rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-green-400 text-sm flex items-center gap-2">
          <span>✅</span>
          <span>
            {oauthSuccess === 'github'   && 'GitHub conectado — repos y contribuciones importados'}
            {oauthSuccess === 'gitlab'   && 'GitLab conectado — proyectos importados'}
            {oauthSuccess === 'linkedin' && 'LinkedIn conectado — perfil importado'}
          </span>
        </div>
      )}
      {oauthError && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-400 text-sm flex items-center gap-2">
          <span>❌</span>
          <span>
            {oauthError === 'github_denied'        && 'Conexión con GitHub cancelada'}
            {oauthError === 'gitlab_denied'        && 'Conexión con GitLab cancelada'}
            {oauthError === 'linkedin_denied'      && 'Conexión con LinkedIn cancelada'}
            {oauthError === 'token_exchange_failed' && 'Error al intercambiar el código de autorización'}
            {oauthError === 'invalid_state'        && 'Error de seguridad: estado inválido. Intenta de nuevo.'}
          </span>
        </div>
      )}

      <div className="space-y-3">
        {PLATFORMS.map(p => {
          const conn = getConn(p.id)
          return (
            <div key={p.id} className={`rounded-2xl border ${p.border} bg-white/[0.02] p-4 flex items-center gap-4`}>

              {/* Icon + info */}
              <div className="text-2xl flex-shrink-0">{p.icon}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className={`font-bold text-sm ${p.color}`}>{p.label}</p>
                  {conn ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-500/15 border border-green-500/25 text-green-400">
                      ✓ Conectado
                    </span>
                  ) : (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/25">
                      No conectado
                    </span>
                  )}
                </div>

                {conn ? (
                  <div className="mt-0.5 space-y-0.5">
                    {conn.platform_name && (
                      <p className="text-white/60 text-xs font-medium">
                        {conn.platform_name}
                        {conn.platform_username && <span className="text-white/30"> · @{conn.platform_username}</span>}
                      </p>
                    )}
                    <p className="text-white/25 text-[11px]">
                      Conectado {fmtDate(conn.connected_at)}
                      {conn.last_sync_at && ` · Sync ${fmtDate(conn.last_sync_at)}`}
                    </p>
                  </div>
                ) : (
                  <p className="text-white/30 text-xs mt-0.5">{p.description}</p>
                )}
              </div>

              {/* Action */}
              {conn ? (
                <div className="flex gap-2 flex-shrink-0">
                  <a
                    href={`/api/oauth/${p.id}`}
                    className="text-[11px] px-3 py-1.5 rounded-lg border border-white/10 text-white/40 hover:text-white/70 hover:border-white/20 transition-all"
                  >
                    Re-sync
                  </a>
                  <button
                    onClick={() => disconnect(p.id)}
                    disabled={disconnecting === p.id}
                    className="text-[11px] px-3 py-1.5 rounded-lg border border-red-500/20 text-red-400/60 hover:bg-red-500/10 hover:text-red-400 transition-all disabled:opacity-50"
                  >
                    {disconnecting === p.id ? '...' : 'Desconectar'}
                  </button>
                </div>
              ) : (
                <a
                  href={`/api/oauth/${p.id}`}
                  className="flex-shrink-0 flex items-center gap-1.5 text-[11px] font-semibold px-4 py-2 rounded-xl bg-[#6c63ff]/20 hover:bg-[#6c63ff]/30 text-[#a5b4fc] border border-[#6c63ff]/20 transition-all"
                >
                  Conectar
                </a>
              )}
            </div>
          )
        })}
      </div>

      <p className="text-white/20 text-[11px] leading-relaxed">
        🔒 Los tokens se cifran con AES-256-GCM y nunca se exponen al cliente.
        Desconectar revoca el acceso sin borrar los datos ya importados.
      </p>
    </div>
  )
}
