import { NextRequest, NextResponse } from 'next/server'
import { buildProposalHTML } from '@/lib/pdf/proposal-template'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const domain = searchParams.get('domain') ?? 'tu-dominio.com'
  const email  = searchParams.get('email')  ?? undefined

  const html = buildProposalHTML({ domain, email })

  let pdfBytes: Uint8Array | null = null
  try {
    const puppeteer = await import('puppeteer')
    const browser = await puppeteer.default.launch({
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
    })
    const page = await browser.newPage()
    await page.setContent(html, { waitUntil: 'load' })
    const buf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '10px', bottom: '10px', left: '0', right: '0' },
    })
    await browser.close()
    pdfBytes = new Uint8Array(buf)
  } catch {
    // Puppeteer no disponible — devolver HTML imprimible
  }

  if (!pdfBytes) {
    // Fallback: HTML con estilos de impresión. El cliente usa Ctrl+P → Guardar como PDF.
    return new NextResponse(html, {
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    })
  }

  const slug = domain.replace(/[^a-z0-9]/gi, '-').toLowerCase()
  return new NextResponse(pdfBytes as unknown as BodyInit, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="propuesta-${slug}-echometrics.pdf"`,
    },
  })
}
