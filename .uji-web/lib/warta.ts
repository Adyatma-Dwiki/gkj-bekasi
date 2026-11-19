import { masaLiturgi } from '@/lib/masa'

export type Warta = {
  tanggal: string
  tema: string
  bacaan: string
  pokok: string
  ukuran: number
}

export type DaftarWarta = {
  tahun: number
  tahunAda: number[]
  terbaru: Warta | null
  daftar: Warta[]
}

export type SatuWarta = Warta & { sebelumnya: string | null; berikutnya: string | null }

export const BATAS_BERKAS = 10 * 1024 * 1024

export function urlPdf(tanggal: string) {
  return `/layanan/warta/${tanggal}/berkas`
}

export function butirPokok(pokok: string) {
  return pokok
    .split('\n')
    .map((baris) => baris.trim())
    .filter(Boolean)
}

export function ukuranBerkas(bita: number) {
  if (bita < 1024 * 1024) return `${Math.max(1, Math.round(bita / 1024))} KB`
  return `${(bita / (1024 * 1024)).toLocaleString('id-ID', { maximumFractionDigits: 1 })} MB`
}

function utc(iso: string) {
  const [tahun, bulan, hari] = iso.split('-').map(Number)
  return new Date(Date.UTC(tahun, bulan - 1, hari, 12))
}

export function bagianTanggal(iso: string) {
  const d = utc(iso)
  const format = (pilihan: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('id-ID', { timeZone: 'UTC', ...pilihan }).format(d)
  return { hari: format({ weekday: 'long' }), tanggal: d.getUTCDate(), bulan: format({ month: 'long' }), tahun: d.getUTCFullYear() }
}

export function warnaMasa(iso: string) {
  const masa = masaLiturgi(iso)
  return {
    masa,
    gaya: { '--masa': masa.warna, '--masa-teks': masa.teks, '--masa-tinta': masa.tinta } as React.CSSProperties,
  }
}
