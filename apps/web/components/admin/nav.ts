export type PeranStaf = 'admin' | 'editor'

export type TautanPanel = {
  href: string
  label: string
  peran?: 'admin'
  kelompok: 'hari-ini' | 'konten' | 'orang'
}

export const tautanPanel: TautanPanel[] = [
  { href: '/admin', label: 'Ringkasan', kelompok: 'hari-ini' },
  { href: '/admin/renungan', label: 'Renungan', kelompok: 'konten' },
  { href: '/admin/warta', label: 'Warta', kelompok: 'konten' },
  { href: '/admin/jadwal', label: 'Jadwal', kelompok: 'konten' },
  { href: '/admin/halaman', label: 'Halaman', kelompok: 'konten' },
  { href: '/admin/jemaat', label: 'Jemaat', peran: 'admin', kelompok: 'orang' },
  { href: '/admin/pengguna', label: 'Pengguna', peran: 'admin', kelompok: 'orang' },
]

const labelKelompok: Record<TautanPanel['kelompok'], string> = {
  'hari-ini': 'Hari ini',
  konten: 'Konten situs',
  orang: 'Orang',
}

export function tautanUntuk(peran: PeranStaf) {
  return tautanPanel.filter((item) => !item.peran || item.peran === peran)
}

export function kelompokNav(tautan: TautanPanel[]) {
  const urutan: TautanPanel['kelompok'][] = ['hari-ini', 'konten', 'orang']
  return urutan
    .map((kelompok) => ({
      kelompok,
      label: labelKelompok[kelompok],
      item: tautan.filter((t) => t.kelompok === kelompok),
    }))
    .filter((bagian) => bagian.item.length > 0)
}
