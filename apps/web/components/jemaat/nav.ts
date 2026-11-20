export type TautanJemaat = {
  href: string
  label: string
  kelompok: 'hari-ini' | 'data'
}

const labelKelompok: Record<TautanJemaat['kelompok'], string> = {
  'hari-ini': 'Hari ini',
  data: 'Data saya',
}

export const tautanJemaat: TautanJemaat[] = [
  { href: '/jemaat', label: 'Ringkasan', kelompok: 'hari-ini' },
  { href: '/jemaat/identitas', label: 'Identitas', kelompok: 'data' },
  { href: '/jemaat/keluarga', label: 'Keluarga', kelompok: 'data' },
]

export function kelompokNav(tautan: TautanJemaat[]) {
  const urutan: TautanJemaat['kelompok'][] = ['hari-ini', 'data']
  return urutan
    .map((kelompok) => ({
      kelompok,
      label: labelKelompok[kelompok],
      item: tautan.filter((item) => item.kelompok === kelompok),
    }))
    .filter((grup) => grup.item.length > 0)
}
