// ============================================================
// ECHO METRICS — Contract API
// POST /api/contracts  { deal_id }  → genera PDF y lo guarda
// GET  /api/contracts/[id]          → devuelve el PDF
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { buildContractHTML } from '@/lib/pdf/contract-template'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export async function POST(req: NextRequest) {
  const { deal_id } = await req.json()
  if (!deal_id) return NextResponse.json({ error: 'deal_id requerido' }, { status: 400 })

  const supabase = await createClient()

  const { data: deal, error } = await supabase
    .from('deals')
    .select('*, client:clients(*), services:deal_services(*, service:service_catalog(*))')
    .eq('id', deal_id)
    .single()

  if (error || !deal) return NextResponse.json({ error: 'Deal no encontrado' }, { status: 404 })

  const { data: currentUser } = await supabase.auth.getUser()
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', currentUser.user?.id ?? '')
    .single()

  const totalUsd = deal.services.reduce(
    (acc: number, s: { price_usd: number; quantity: number }) => acc + s.price_usd * s.quantity,
    0
  )

  const html = buildContractHTML({
    client: deal.client,
    services: deal.services,
    deal,
    total_usd: totalUsd,
    payment_terms: '',
    start_date: format(new Date(), 'd MMMM yyyy', { locale: es }),
    issued_by: profile?.full_name ?? 'Echo Metrics',
    issued_date: format(new Date(), 'd MMMM yyyy', { locale: es }),
  })

  // Generar PDF usando Puppeteer
  let pdfBuffer: Buffer | null = null
  try {
    const puppeteer = await import('puppeteer')
    const browser = await puppeteer.default.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] })
    const page = await browser.newPage()
    await page.setContent(html, { waitUntil: 'load' })
    pdfBuffer = await page.pdf({ format: 'A4', printBackground: true, margin: { top: '20px', bottom: '20px' } }) as unknown as Buffer
    await browser.close()
  } catch (err) {
    console.error('Puppeteer error:', err)
  }

  // Subir PDF a Supabase Storage
  let pdfUrl: string | null = null
  if (pdfBuffer) {
    const fileName = `contracts/${deal_id}-${Date.now()}.pdf`
    const { error: uploadError } = await supabase.storage
      .from('documents')
      .upload(fileName, pdfBuffer, { contentType: 'application/pdf', upsert: true })

    if (!uploadError) {
      const { data: urlData } = supabase.storage.from('documents').getPublicUrl(fileName)
      pdfUrl = urlData.publicUrl
    }
  }

  // Guardar contrato en DB
  const { data: contract } = await supabase
    .from('contracts')
    .insert({
      deal_id,
      client_id: deal.client_id,
      pdf_url: pdfUrl,
      created_by: currentUser.user?.id,
    })
    .select()
    .single()

  if (pdfUrl) {
    await supabase.from('deals').update({ contract_url: pdfUrl }).eq('id', deal_id)
  }

  return NextResponse.json({
    success: true,
    contract_id: contract?.id,
    pdf_url: pdfUrl,
    html: !pdfUrl ? html : undefined, // fallback si puppeteer falla
  })
}
