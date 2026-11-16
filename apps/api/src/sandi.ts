import { sandiDariTanggal } from '@gkj/shared'
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

export function hashSandi(sandi: string): string {
  const garam = randomBytes(16).toString('hex')
  const hash = scryptSync(sandi, garam, 32).toString('hex')
  return `scrypt$${garam}$${hash}`
}

export function hashSandiTanggal(iso: string): string | null {
  const sandi = sandiDariTanggal(iso)
  if (!sandi) return null
  return hashSandi(sandi)
}

export function cocokSandi(sandi: string, tersimpan: string): boolean {
  const [jenis, garam, hash] = tersimpan.split('$')
  if (jenis !== 'scrypt' || !garam || !hash) return false
  const ulang = scryptSync(sandi, garam, 32)
  const ada = Buffer.from(hash, 'hex')
  if (ada.length !== ulang.length) return false
  return timingSafeEqual(ada, ulang)
}
