import { hariDariIso } from './tanggal'

export type BahasaIbadah = 'indonesia' | 'jawa' | 'campuran'
export type StatusTerbit = 'draf' | 'terbit'

export type Rutin = {
  id: string
  nama: string
  hari: number
  jamMulai: string
  jamSelesai: string | null
  tempat: string
  bahasaIbadah: BahasaIbadah | null
  catatan: string | null
  aktif: boolean
}

export type Agenda = {
  id: string
  tanggal: string
  nama: string
  jamMulai: string
  jamSelesai: string | null
  tempat: string
  catatan: string | null
  status: StatusTerbit
}

export type Pembatalan = {
  tanggal: string
  rutinId: string | null
  agendaId: string | null
  alasan: string
}

export type ItemJadwal = {
  sumber: 'rutin' | 'agenda'
  id: string
  nama: string
  jamMulai: string
  jamSelesai: string | null
  tempat: string
  bahasaIbadah: BahasaIbadah | null
  catatan: string | null
}

export type HasilJadwal = {
  tanggal: string
  zona: 'Asia/Jakarta'
  berlangsung: ItemJadwal[]
  dibatalkan: Array<ItemJadwal & { alasan: string }>
}

function dariRutin(rutin: Rutin): ItemJadwal {
  return {
    sumber: 'rutin',
    id: rutin.id,
    nama: rutin.nama,
    jamMulai: rutin.jamMulai,
    jamSelesai: rutin.jamSelesai,
    tempat: rutin.tempat,
    bahasaIbadah: rutin.bahasaIbadah,
    catatan: rutin.catatan,
  }
}

function dariAgenda(agenda: Agenda): ItemJadwal {
  return {
    sumber: 'agenda',
    id: agenda.id,
    nama: agenda.nama,
    jamMulai: agenda.jamMulai,
    jamSelesai: agenda.jamSelesai,
    tempat: agenda.tempat,
    bahasaIbadah: null,
    catatan: agenda.catatan,
  }
}

export function gabungJadwal(input: {
  tanggal: string
  rutin: Rutin[]
  agenda: Agenda[]
  pembatalan: Pembatalan[]
}): HasilJadwal {
  const hari = hariDariIso(input.tanggal)
  const batal = input.pembatalan.filter((item) => item.tanggal === input.tanggal)
  const berlangsung: ItemJadwal[] = []
  const dibatalkan: Array<ItemJadwal & { alasan: string }> = []

  for (const rutin of input.rutin) {
    if (!rutin.aktif || rutin.hari !== hari) continue
    const alasan = batal.find((item) => item.rutinId === rutin.id)?.alasan
    const item = dariRutin(rutin)
    if (alasan) dibatalkan.push({ ...item, alasan })
    else berlangsung.push(item)
  }

  for (const agenda of input.agenda) {
    if (agenda.status !== 'terbit' || agenda.tanggal !== input.tanggal) continue
    const alasan = batal.find((item) => item.agendaId === agenda.id)?.alasan
    const item = dariAgenda(agenda)
    if (alasan) dibatalkan.push({ ...item, alasan })
    else berlangsung.push(item)
  }

  const urut = (a: ItemJadwal, b: ItemJadwal) => a.jamMulai.localeCompare(b.jamMulai)
  berlangsung.sort(urut)
  dibatalkan.sort(urut)

  return {
    tanggal: input.tanggal,
    zona: 'Asia/Jakarta',
    berlangsung,
    dibatalkan,
  }
}
