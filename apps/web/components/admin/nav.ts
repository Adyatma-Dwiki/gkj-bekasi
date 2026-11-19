export type PeranStaf = 'admin' | 'editor'

export type TautanPanel = {
  href: string
  label: string
  peran?: 'admin'
}

export const tautanPanel: TautanPanel[] = [
  { href: '/admin', label: 'Ringkasan' },
  { href: '/admin/renungan', label: 'Renungan' },
  { href: '/admin/warta', label: 'Warta' },
  { href: '/admin/jadwal', label: 'Jadwal' },
  { href: '/admin/halaman', label: 'Halaman' },
  { href: '/admin/jemaat', label: 'Jemaat', peran: 'admin' },
  { href: '/admin/pengguna', label: 'Pengguna', peran: 'admin' },
]

export function tautanUntuk(peran: PeranStaf) {
  return tautanPanel.filter((item) => !item.peran || item.peran === peran)
}
