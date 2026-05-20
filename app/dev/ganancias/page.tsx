import { redirect } from 'next/navigation'
import { getDevSession } from '@/lib/dev/session'
import { createServiceClient } from '@/lib/supabase/server'
import { calculateDevPayout } from '@/lib/developer/subscriptions'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export default async function GananciasPage() {
  const session = await getDevSession()
  if (!session) redirect('/dev/auth')

  const supabase = await createServiceClient()

  const { data: history } = await supabase
    .from('tasks')
    .select('id, title, status, estimated_hours, updated_at')
    .eq('dev_app_id', session.developer_id)
    .eq('status', 'approved')
    .order('updated_at', { ascending: false })
    .limit(50)

  const totalEarned = (history ?? []).reduce((sum, t) => {
    return sum + calculateDevPayout((t.estimated_hours ?? 8) * 45).devPayout
  }, 0)

  return (
    <div className="space-y-6">
      <div>
        <p className="text-white/40 text-sm">Historial</p>
        <h1 className="text-2xl font-black text-white mt-0.5">Ganancias</h1>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-white/40 text-xs mb-1">Total ganado (histórico)</p>
          <p className="text-[#6c63ff] font-black text-2xl">${totalEarned.toFixed(0)} USD</p>
          <p className="text-white/25 text-xs mt-1">estimado basado en horas</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-white/40 text-xs mb-1">Proyectos completados</p>
          <p className="text-white font-black text-2xl">{history?.length ?? 0}</p>
          <p className="text-white/25 text-xs mt-1">en total</p>
        </div>
      </div>

      {/* Lista */}
      {(!history || history.length === 0) ? (
        <div className="rounded-xl border border-white/8 bg-white/[0.02] p-10 text-center">
          <p className="text-white/30 text-sm">Aún no tienes proyectos completados.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {history.map(task => {
            const payout = calculateDevPayout((task.estimated_hours ?? 8) * 45)
            return (
              <div key={task.id} className="flex items-center gap-4 rounded-xl border border-white/8 bg-white/[0.02] px-4 py-3">
                <div className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-white/80 text-sm font-medium truncate">{task.title}</p>
                  <p className="text-white/30 text-xs">
                    {format(new Date(task.updated_at), "d 'de' MMMM yyyy", { locale: es })}
                    {' · '}~{task.estimated_hours ?? '?'} hrs
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-[#6c63ff] font-black text-sm">${payout.devPayout.toFixed(0)}</p>
                  <p className="text-white/25 text-[10px]">USD</p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
