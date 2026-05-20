export interface FiscalInfo {
  rfc:            string | null
  razon_social:   string | null
  regimen_fiscal: string | null
  clabe:          string | null
  banco:          string | null
}

export interface InvoiceInfo {
  id:                 string
  invoice_folio:      string | null
  invoice_url:        string | null
  invoice_amount_usd: number | null
  rfc_issuer:         string | null
  amount_ok:          boolean | null
  rfc_ok:             boolean | null
  status:             string   // pending | approved | rejected
  rejection_reason:   string | null
  submitted_at:       string
}

export interface ComplianceChecks {
  rfc:               boolean
  razon_social:      boolean
  clabe:             boolean
  invoice_submitted: boolean
  invoice_amount_ok: boolean
  invoice_rfc_ok:    boolean
  invoice_approved:  boolean
}

export interface ComplianceResult {
  ok:      boolean
  score:   number    // 0–7
  checks:  ComplianceChecks
  missing: string[]  // Labels para Telegram/UI
}

// Nombres legibles para cada check (usados en mensajes al dev)
export const CHECK_LABELS: Record<keyof ComplianceChecks, string> = {
  rfc:               'RFC registrado en tu perfil',
  razon_social:      'Razón social registrada en tu perfil',
  clabe:             'CLABE bancaria registrada en tu perfil',
  invoice_submitted: 'Factura enviada',
  invoice_amount_ok: 'Monto de factura coincide con el pago',
  invoice_rfc_ok:    'RFC en la factura coincide con tu RFC registrado',
  invoice_approved:  'Factura aprobada por el equipo',
}

export function evaluateCompliance(
  fiscal: FiscalInfo | null,
  invoice: InvoiceInfo | null,
): ComplianceResult {
  const checks: ComplianceChecks = {
    rfc:               !!fiscal?.rfc,
    razon_social:      !!fiscal?.razon_social,
    clabe:             !!fiscal?.clabe,
    invoice_submitted: !!invoice,
    invoice_amount_ok: invoice?.amount_ok === true,
    invoice_rfc_ok:    invoice?.rfc_ok === true,
    invoice_approved:  invoice?.status === 'approved',
  }

  const missing: string[] = []
  for (const [key, passed] of Object.entries(checks) as [keyof ComplianceChecks, boolean][]) {
    if (!passed) missing.push(CHECK_LABELS[key])
  }

  const score = Object.values(checks).filter(Boolean).length

  return { ok: missing.length === 0, score, checks, missing }
}
