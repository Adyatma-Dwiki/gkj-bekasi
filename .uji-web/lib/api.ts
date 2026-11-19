import { formatTanggalId } from '@gkj/shared'

const API = process.env.API_URL ?? 'http://127.0.0.1:4000'

export async function ambil<T>(jalur: string): Promise<T | null> {
  try {
    const res = await fetch(`${API}${jalur}`, { cache: 'no-store' })
    if (!res.ok) return null
    return (await res.json()) as T
  } catch {
    return null
  }
}

export function tanggalPanjang(iso: string): string {
  return formatTanggalId(iso)
}

export const namaHari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
