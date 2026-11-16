import { createHmac, timingSafeEqual } from 'node:crypto'
import { HttpException } from '@nestjs/common'
import type { Request } from 'express'

const rahasia =
  process.env.SESI_RAHASIA ??
  (process.env.NODE_ENV === 'production' ? '' : 'dev-hanya-lokal')

if (!rahasia) {
  throw new Error('SESI_RAHASIA kosong')
}

const DUABELAS_JAM = 12 * 60 * 60 * 1000

export const KUE_STAF = 'gkj_staf'
export const KUE_JEMAT = 'gkj_jemaat'

type Muatan = {
  sub: string
  jenis: 'staf' | 'jemaat'
  peran?: 'admin' | 'editor'
  exp: number
}

export function buatToken(muatan: Omit<Muatan, 'exp'>): string {
  const isi = Buffer.from(JSON.stringify({ ...muatan, exp: Date.now() + DUABELAS_JAM })).toString(
    'base64url',
  )
  const mac = createHmac('sha256', rahasia).update(isi).digest('base64url')
  return `${isi}.${mac}`
}

export function bacaToken(token: string | null): Muatan | null {
  if (!token) return null
  const [isi, mac] = token.split('.')
  if (!isi || !mac) return null
  const ulang = createHmac('sha256', rahasia).update(isi).digest('base64url')
  const a = Buffer.from(mac)
  const b = Buffer.from(ulang)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null
  try {
    const data = JSON.parse(Buffer.from(isi, 'base64url').toString()) as Muatan
    if (typeof data.exp !== 'number' || data.exp < Date.now()) return null
    if (!data.sub || (data.jenis !== 'staf' && data.jenis !== 'jemaat')) return null
    return data
  } catch {
    return null
  }
}

export function bacaCookie(header: string | undefined, nama: string): string | null {
  if (!header) return null
  for (const bagian of header.split(';')) {
    const [kunci, ...sisa] = bagian.trim().split('=')
    if (kunci === nama) return decodeURIComponent(sisa.join('='))
  }
  return null
}

export function sesiStaf(req: Request): { id: string; peran: 'admin' | 'editor' } | null {
  const data = bacaToken(bacaCookie(req.headers.cookie, KUE_STAF))
  if (!data || data.jenis !== 'staf') return null
  if (data.peran !== 'admin' && data.peran !== 'editor') return null
  return { id: data.sub, peran: data.peran }
}

export function wajibStaf(req: Request, hanyaAdmin = false): { id: string; peran: 'admin' | 'editor' } {
  const sesi = sesiStaf(req)
  if (!sesi) throw new HttpException({ pesan: 'Silakan masuk.' }, 401)
  if (hanyaAdmin && sesi.peran !== 'admin') {
    throw new HttpException({ pesan: 'Halaman ini hanya untuk admin.' }, 403)
  }
  return sesi
}

export function wajibJemaat(req: Request): { id: string } {
  const data = bacaToken(bacaCookie(req.headers.cookie, KUE_JEMAT))
  if (!data || data.jenis !== 'jemaat') throw new HttpException({ pesan: 'Silakan masuk.' }, 401)
  return { id: data.sub }
}
