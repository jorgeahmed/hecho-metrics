// POST /api/dev/tasks/[id]/invoice
// El dev envía su factura para una tarea asignada

import { NextRequest, NextResponse } from 'next/server'
import { getDevSession } from '@/lib/dev/session'
import { createServiceClient } from '@/lib/supabase/server'
import { sendDM } from '@/lib/telegram/bot'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getDevSession()
  if (!session) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { id: taskId } = await params
  const { invoice_folio, invoice_url, invoice_amount_usd, rfc_issuer } = await req.json()

  if (!invoice_url) return NextResponse.json({ error: 'URL de factura requerida' }, { status: 400 })

  const supabase = await createServiceClient()

  // Verificar que la tarea pertenece al dev
  const { data: task } = await supabase
    .from('tasks')
    .select('id, title, pay_usd, dev_app_id')
    .eq('id', taskId)
    .eq('dev_app_id', session.developer_id)
    .maybeSingle()

  if (!task) return NextResponse.json({ error: 'Tarea no encontrada' }, { status: 404 })

  // Obtener RFC del dev para comparar automáticamente
  const { data: fiscal } = await supabase
    .from('developer_fiscal_info')
    .select('rfc')
    .eq('developer_id', session.developer_id)
    .maybeSingle()

  const amount_ok = invoice_amount_usd != null
    ? Math.abs(Number(invoice_amount_usd) - Number(task.pay_usd)) < 1
    : null

  const rfc_ok = fiscal?.rfc && rfc_issuer
    ? fiscal.rfc.toUpperCase().trim() === rfc_issuer.toUpperCase().trim()
    : null

  // Archivar versión anterior si existe
  await supabase
    .from('task_invoices')
    .update({ status: 'superseded' })
    .eq('task_id', taskId)
    .eq('developer_id', session.developer_id)
    .neq('status', 'superseded')

  const { data: inv } = await supabase
    .from('task_invoices')
    .insert({
      task_id:            taskId,
      developer_id:       session.developer_id,
      invoice_folio:      invoice_folio   ?? null,
      invoice_url,
      invoice_amount_usd: invoice_amount_usd ?? null,
      rfc_issuer:         rfc_issuer       ?? null,
      amount_ok,
      rfc_ok,
      status: 'pending',
    })
    .select('id')
    .single()

  // Notificar al admin para revisión
  const adminId = process.env.TELEGRAM_JORGE_CHAT_ID
  if (adminId) {
    const issues: string[] = []
    if (amount_ok === false) issues.push('⚠️ Monto no coincide')
    if (rfc_ok    === false) issues.push('⚠️ RFC no coincide')

    await sendDM(Number(adminId),
      [
        `📄 <b>Factura recibida — revisar</b>`,
        ``,
        `📌 ${task.title}`,
        `👨‍💻 Dev: ${session.name}`,
        `💰 Pago: $${(task.pay_usd ?? 0).toFixed(2)} USD`,
        `📄 Folio: ${invoice_folio ?? '—'}`,
        invoice_amount_usd ? `💵 Monto factura: $${Number(invoice_amount_usd).toFixed(2)}` : '',
        issues.length ? `\n${issues.join('\n')}` : `\n✅ Montos y RFC coinciden`,
        ``,
        `Revisar en /app/finanzas`,
      ].filter(Boolean).join('\n')
    ).catch(() => {})
  }

  await supabase.from('payment_audit_log').insert({
    task_id:  taskId,
    actor:    session.name,
    action:   'invoice_submitted',
    metadata: { invoice_id: inv?.id, folio: invoice_folio, amount_ok, rfc_ok },
  })

  return NextResponse.json({ success: true, invoice_id: inv?.id })
}
