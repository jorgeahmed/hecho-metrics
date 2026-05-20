import { NextRequest, NextResponse } from 'next/server'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(_req: NextRequest) {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const supabase = await createServiceClient()
  const { data } = await supabase
    .from('credential_access_requests')
    .select(`
      id, status, reason, created_at, developer_id,
      credential:credential_id ( label, platform,
        client:client_id ( company_name )
      )
    `)
    .order('created_at', { ascending: false })
    .limit(50)

  // Enriquecer con nombre del dev
  const devIds = [...new Set((data ?? []).map(r => r.developer_id))]
  let devMap: Record<string, string> = {}
  if (devIds.length) {
    const { data: devs } = await supabase
      .from('developer_applications')
      .select('id, name')
      .in('id', devIds)
    devMap = Object.fromEntries((devs ?? []).map(d => [d.id, d.name]))
  }

  const enriched = (data ?? []).map(r => ({
    ...r,
    dev: { name: devMap[r.developer_id] ?? 'Dev desconocido' },
  }))

  return NextResponse.json({ requests: enriched })
}
