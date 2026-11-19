export type Kelompok = 'ibadah' | 'anak' | 'remaja' | 'pemuda' | 'event'

export const SARING: { id: 'semua' | Kelompok; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'ibadah', label: 'Ibadah' },
  { id: 'anak', label: 'Anak' },
  { id: 'remaja', label: 'Remaja' },
  { id: 'pemuda', label: 'Pemuda' },
  { id: 'event', label: 'Event' },
]

export const URUTAN: Record<Kelompok, number> = {
  ibadah: 0,
  pemuda: 1,
  remaja: 2,
  anak: 3,
  event: 4,
}

export type ItemKalender = {
  id: string
  nama: string
  jamMulai: string
  jamSelesai: string | null
  tempat: string
  bahasaIbadah: string | null
  catatan: string | null
  kelompok: Kelompok
  batal: boolean
  alasan: string
}

export type HariKalender = {
  tanggal: string
  item: ItemKalender[]
}

type ItemApi = Omit<ItemKalender, 'kelompok' | 'batal' | 'alasan'> & { sumber: 'rutin' | 'agenda' }
type HariApi = { tanggal: string; berlangsung: ItemApi[]; dibatalkan: Array<ItemApi & { alasan: string }> }

export type JawabanJadwal = { hari: HariApi[] }

export function kelompokDari(nama: string, sumber: 'rutin' | 'agenda'): Kelompok {
  if (sumber === 'agenda') return 'event'
  const n = nama.toLowerCase()
  if (n.includes('anak')) return 'anak'
  if (n.includes('remaja')) return 'remaja'
  if (n.includes('pemuda')) return 'pemuda'
  return 'ibadah'
}

export function bulanSekarang() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit' }).format(new Date()).slice(0, 7)
}

export function bulanSah(nilai: string | undefined) {
  if (!nilai || !/^\d{4}-\d{2}$/.test(nilai)) return bulanSekarang()
  const angka = Number(nilai.slice(5))
  return angka >= 1 && angka <= 12 ? nilai : bulanSekarang()
}

export function geserBulan(bulan: string, langkah: number) {
  const [tahun, angka] = bulan.split('-').map(Number)
  const tanggal = new Date(Date.UTC(tahun, angka - 1 + langkah, 1))
  return `${tanggal.getUTCFullYear()}-${String(tanggal.getUTCMonth() + 1).padStart(2, '0')}`
}

export function akhirBulan(bulan: string) {
  const [tahun, angka] = bulan.split('-').map(Number)
  const hari = new Date(Date.UTC(tahun, angka, 0)).getUTCDate()
  return `${bulan}-${String(hari).padStart(2, '0')}`
}

function keItem(item: ItemApi, batal: boolean, alasan = ''): ItemKalender {
  const { sumber, ...isi } = item
  return { ...isi, kelompok: kelompokDari(item.nama, sumber), batal, alasan }
}

export function keKalender(data: JawabanJadwal | null): HariKalender[] {
  return (data?.hari ?? []).map((satu) => ({
    tanggal: satu.tanggal,
    item: [
      ...satu.berlangsung.map((item) => keItem(item, false)),
      ...satu.dibatalkan.map((item) => keItem(item, true, item.alasan)),
    ],
  }))
}
