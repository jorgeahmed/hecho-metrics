// ============================================================
// HECHO METRICS — Vault Crypto
// AES-256-GCM usando Node.js crypto nativo
// La clave maestra NUNCA sale del servidor (env var)
// Formato cifrado: iv_hex:data_hex:tag_hex
// ============================================================

import { createCipheriv, createDecipheriv, randomBytes } from 'crypto'

const ALGO = 'aes-256-gcm'

function key(): Buffer {
  const hex = process.env.VAULT_MASTER_KEY
  if (!hex || hex.length !== 64) throw new Error('VAULT_MASTER_KEY no configurada o inválida (debe ser 64 hex chars)')
  return Buffer.from(hex, 'hex')
}

export function encrypt(plaintext: string): string {
  const iv     = randomBytes(16)
  const cipher = createCipheriv(ALGO, key(), iv)
  const enc    = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()])
  const tag    = cipher.getAuthTag()
  return `${iv.toString('hex')}:${enc.toString('hex')}:${tag.toString('hex')}`
}

export function decrypt(encrypted: string): string {
  const parts = encrypted.split(':')
  if (parts.length !== 3) throw new Error('Formato de credencial inválido')
  const [ivHex, encHex, tagHex] = parts
  const decipher = createDecipheriv(ALGO, key(), Buffer.from(ivHex, 'hex'))
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'))
  return decipher.update(Buffer.from(encHex, 'hex')).toString('utf8') + decipher.final('utf8')
}
