export type IdMasa = 'adven' | 'natal' | 'biasa' | 'prapaskah' | 'paskah' | 'pentakosta'

export type Masa = { id: IdMasa; nama: string; warna: string; teks: string; tinta: string }

const MASA: Record<IdMasa, Omit<Masa, 'id'>> = {
  adven: { nama: 'Masa Adven', warna: '#5b3a8c', teks: '#ffffff', tinta: '#5b3a8c' },
  natal: { nama: 'Masa Natal', warna: '#c9973a', teks: '#1a1d24', tinta: '#7a5617' },
  biasa: { nama: 'Masa Biasa', warna: '#2f6b3f', teks: '#ffffff', tinta: '#2f6b3f' },
  prapaskah: { nama: 'Masa Prapaskah', warna: '#5b3a8c', teks: '#ffffff', tinta: '#5b3a8c' },
  paskah: { nama: 'Masa Paskah', warna: '#c9973a', teks: '#1a1d24', tinta: '#7a5617' },
  pentakosta: { nama: 'Pentakosta', warna: '#b3261e', teks: '#ffffff', tinta: '#b3261e' },
}

const HARI = 86_400_000

function utc(tahun: number, bulan: number, hari: number) {
  return Date.UTC(tahun, bulan - 1, hari)
}

function paskah(tahun: number) {
  const a = tahun % 19
  const b = Math.floor(tahun / 100)
  const c = tahun % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const bulan = Math.floor((h + l - 7 * m + 114) / 31)
  const hari = ((h + l - 7 * m + 114) % 31) + 1
  return utc(tahun, bulan, hari)
}

function adven(tahun: number) {
  const natal = utc(tahun, 12, 25)
  const hari = new Date(natal).getUTCDay()
  return natal - (hari === 0 ? 7 : hari) * HARI - 21 * HARI
}

function rentang(tahun: number): Array<[number, number, IdMasa]> {
  const p = paskah(tahun)
  return [
    [utc(tahun, 1, 1), utc(tahun, 1, 6), 'natal'],
    [p - 46 * HARI, p - HARI, 'prapaskah'],
    [p, p + 48 * HARI, 'paskah'],
    [p + 49 * HARI, p + 49 * HARI, 'pentakosta'],
    [adven(tahun), utc(tahun, 12, 23), 'adven'],
    [utc(tahun, 12, 24), utc(tahun, 12, 31), 'natal'],
  ]
}

export function masaLiturgi(iso: string): Masa {
  const [tahun, bulan, hari] = iso.split('-').map(Number)
  const t = utc(tahun, bulan, hari)
  const id = rentang(tahun).find(([mulai, sampai]) => t >= mulai && t <= sampai)?.[2] ?? 'biasa'
  return { id, ...MASA[id] }
}
