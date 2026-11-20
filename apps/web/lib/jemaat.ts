export type Hubungan = 'pasangan' | 'anak' | 'orangtua' | 'lain'
export type Kelamin = 'laki-laki' | 'perempuan'
export type StatusJemaat = 'warga' | 'titipan' | 'tamu' | 'calon'

export const statusLabel: Record<StatusJemaat, string> = {
  warga: 'Warga',
  titipan: 'Titipan',
  tamu: 'Tamu',
  calon: 'Calon',
}

export const hubunganLabel: Record<Hubungan, string> = {
  pasangan: 'Pasangan',
  anak: 'Anak',
  orangtua: 'Orang tua',
  lain: 'Lain',
}

export type BarisKeluarga = {
  id?: string
  nomorAnggota: string
  hubungan: Hubungan
  namaLengkap: string
  jenisKelamin: Kelamin | ''
  tempatLahir: string
  tanggalLahir: string
  menunggu: boolean
}

export type Pandangan = {
  diri: {
    kepalaKeluarga: 'ya' | 'tidak' | null
    nomorAnggota: string
    namaLengkap: string
    namaPanggilan: string
    pekerjaan: string
    klasifikasi: StatusJemaat
    kelompok: string
    jenisKelamin: Kelamin | null
    tempatLahir: string
    tanggalLahir: string
    alamat: string
    noHp: string
    statusDalamKeluarga: Hubungan | null
    statusPernikahan: string
    baptisan: boolean | null
    tanggalBaptis: string | null
    sidi: boolean | null
    tanggalSidi: string | null
  }
  lembar: null | {
    kepala: { nomorAnggota: string; namaLengkap: string; alamat: string }
    anggota: Array<{
      hubunganId: string
      hubungan: Hubungan
      nomorAnggota: string | null
      namaLengkap: string
      jenisKelamin: Kelamin | null
      tempatLahir: string
      tanggalLahir: string | null
    }>
  }
  permintaanMasuk: Array<{ hubunganId: string; nomorKepala: string; hubungan: Hubungan }>
  permintaanKeluar: Array<{ hubunganId: string; nomorAnggota: string; hubungan: Hubungan }>
}

export function barisKosong(): BarisKeluarga {
  return {
    nomorAnggota: '',
    hubungan: 'anak',
    namaLengkap: '',
    jenisKelamin: '',
    tempatLahir: '',
    tanggalLahir: '',
    menunggu: false,
  }
}

export function barisDariPandangan(json: Pandangan): BarisKeluarga[] {
  const dariLembar = (json.lembar?.anggota ?? []).map((item) => ({
    id: item.hubunganId,
    nomorAnggota: item.nomorAnggota ?? '',
    hubungan: item.hubungan,
    namaLengkap: item.namaLengkap,
    jenisKelamin: (item.jenisKelamin ?? '') as Kelamin | '',
    tempatLahir: item.tempatLahir,
    tanggalLahir: item.tanggalLahir ?? '',
    menunggu: false,
  }))
  const sudah = new Set(dariLembar.map((item) => item.id))
  const tunggu = json.permintaanKeluar
    .filter((item) => !sudah.has(item.hubunganId))
    .map((item) => ({
      ...barisKosong(),
      id: item.hubunganId,
      nomorAnggota: item.nomorAnggota,
      hubungan: item.hubungan,
      menunggu: true,
    }))
  return [...dariLembar, ...tunggu]
}

export function badanAnggota(anggota: BarisKeluarga[]) {
  return anggota.map((item) => ({
    id: item.id,
    nomorAnggota: item.nomorAnggota,
    hubungan: item.hubungan,
    namaLengkap: item.namaLengkap,
    jenisKelamin: item.jenisKelamin || null,
    tempatLahir: item.tempatLahir,
    tanggalLahir: item.tanggalLahir || null,
  }))
}
