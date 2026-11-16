const ZONA = 'Asia/Jakarta'

export function tanggalWib(sekarang: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONA,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(sekarang)
}

export function formatTanggalId(iso: string): string {
  const [tahun, bulan, hari] = iso.split('-').map(Number)
  const tanggal = new Date(Date.UTC(tahun, bulan - 1, hari, 12))
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(tanggal)
}

export function hariDariIso(iso: string): number {
  const [tahun, bulan, hari] = iso.split('-').map(Number)
  return new Date(Date.UTC(tahun, bulan - 1, hari, 12)).getUTCDay()
}

function tanggalSah(tahun: number, bulan: number, hari: number): boolean {
  const cek = new Date(Date.UTC(tahun, bulan - 1, hari))
  return cek.getUTCFullYear() === tahun && cek.getUTCMonth() === bulan - 1 && cek.getUTCDate() === hari
}

export function normalisasiTanggalLahir(masukan: string): string | null {
  const angka = masukan.replace(/\D/g, '')
  if (angka.length !== 8) return null
  const dd = Number(angka.slice(0, 2))
  const mm = Number(angka.slice(2, 4))
  const yyyy = Number(angka.slice(4, 8))
  if (yyyy < 1900 || yyyy > 2100) return null
  if (!tanggalSah(yyyy, mm, dd)) return null
  return `${yyyy}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`
}

export function normalisasiTanggalProfil(masukan: string): string | null {
  if (/^\d{4}-\d{2}-\d{2}$/.test(masukan)) {
    const [tahun, bulan, hari] = masukan.split('-').map(Number)
    if (tanggalSah(tahun, bulan, hari)) return masukan
    return null
  }
  return normalisasiTanggalLahir(masukan)
}

export function normalisasiSandiJemaat(masukan: string): string | null {
  const angka = masukan.replace(/\D/g, '')
  if (angka.length !== 6) return null
  const dd = Number(angka.slice(0, 2))
  const mm = Number(angka.slice(2, 4))
  const yy = Number(angka.slice(4, 6))
  if (!tanggalSah(1900 + yy, mm, dd) && !tanggalSah(2000 + yy, mm, dd)) return null
  return angka
}

export function sandiDariTanggal(iso: string): string | null {
  const bagian = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!bagian) return null
  return normalisasiSandiJemaat(`${bagian[3]}${bagian[2]}${bagian[1].slice(2)}`)
}

export function sandiCocok(tersimpan: string, masukan: string): boolean {
  const sandi = sandiDariTanggal(tersimpan)
  const ketikan = normalisasiSandiJemaat(masukan)
  return sandi !== null && ketikan === sandi
}
