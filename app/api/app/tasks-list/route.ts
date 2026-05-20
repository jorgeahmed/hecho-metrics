import { NextRequest, NextResponse } from 'next/server'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const status = req.nextUrl.searchParams.get('status') ?? 'review'

  const supabase = await createServiceClient()
  const { data } = await supabase
    .from('tasks')
    .select(`
      id, title, status, estimated_hours,
      project:project_id (
        name,
        client:client_id ( company_name, website_url )
      ),
      deliverables ( id, file_url, file_name, approved )
    `)
    .eq('status', status)
    .order('updated_at', { ascending: false })
    .limit(50)

  return NextResponse.json({ tasks: data ?? [] })
}
