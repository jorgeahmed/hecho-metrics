export const DOC_TYPES = {
  rfc_constancia: {
    label:       'Constancia de Situación Fiscal',
    description: 'PDF del SAT con RFC y datos fiscales vigentes',
    icon:        '🏛️',
    required:    true,
    accept:      '.pdf,.jpg,.jpeg,.png',
  },
  ine: {
    label:       'Identificación Oficial (INE / Pasaporte)',
    description: 'Ambas caras del INE o portada de pasaporte vigente',
    icon:        '🪪',
    required:    true,
    accept:      '.pdf,.jpg,.jpeg,.png',
  },
  estado_cuenta: {
    label:       'Estado de Cuenta (CLABE)',
    description: 'Documento bancario que muestre tu CLABE de 18 dígitos',
    icon:        '🏦',
    required:    true,
    accept:      '.pdf,.jpg,.jpeg,.png',
  },
  comprobante_domicilio: {
    label:       'Comprobante de Domicilio',
    description: 'Recibo de luz, agua o teléfono — no mayor a 3 meses',
    icon:        '🏠',
    required:    false,
    accept:      '.pdf,.jpg,.jpeg,.png',
  },
  contrato: {
    label:       'Contrato Echo Metrics Firmado',
    description: 'Contrato de prestación de servicios con firma autógrafa o e.firma',
    icon:        '📝',
    required:    true,
    accept:      '.pdf',
  },
} as const

export type DocType = keyof typeof DOC_TYPES

export const REQUIRED_DOCS = (Object.entries(DOC_TYPES) as [DocType, typeof DOC_TYPES[DocType]][])
  .filter(([, v]) => v.required)
  .map(([k]) => k)
