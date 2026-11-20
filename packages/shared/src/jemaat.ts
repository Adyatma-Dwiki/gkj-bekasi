export type JenisKelamin = 'laki-laki' | 'perempuan'
export type StatusJemaat = 'warga' | 'titipan' | 'tamu' | 'calon'
export type HubunganKeluarga = 'pasangan' | 'anak' | 'orangtua' | 'lain'
export type StatusHubungan = 'aktif' | 'menunggu' | 'ditolak'
export type PilihanKepala = 'ya' | 'tidak'

export type ProfilDiri = {
  id: string
  nomorAnggota: string
  tanggalLahir: string
  kepalaKeluarga: PilihanKepala | null
  namaLengkap: string
  namaPanggilan: string
  pekerjaan: string
  klasifikasi: StatusJemaat
  kelompok: string
  jenisKelamin: JenisKelamin | null
  tempatLahir: string
  alamat: string
  noHp: string
  statusDalamKeluarga: HubunganKeluarga | null
  statusPernikahan: string
  baptisan: boolean | null
  tanggalBaptis: string | null
  sidi: boolean | null
  tanggalSidi: string | null
}

export type Keluarga = {
  id: string
  kepalaId: string
}

export type BarisKeluarga = {
  id: string
  keluargaId: string
  anggotaId: string | null
  nomorDitaut: string | null
  status: StatusHubungan
  hubungan: HubunganKeluarga
  namaLengkap: string
  jenisKelamin: JenisKelamin | null
  tempatLahir: string
  tanggalLahir: string | null
  baptisan: boolean | null
  tanggalBaptis: string | null
  sidi: boolean | null
  tanggalSidi: string | null
  urutan: number
}

export type AnggotaPadaLembar = {
  hubunganId: string
  hubungan: HubunganKeluarga
  nomorAnggota: string | null
  namaLengkap: string
  jenisKelamin: JenisKelamin | null
  tempatLahir: string
  tanggalLahir: string | null
  alamat: string | null
  noHp: string | null
  baptisan: boolean | null
  tanggalBaptis: string | null
  sidi: boolean | null
  tanggalSidi: string | null
}

export type LembarKeluarga = {
  keluargaId: string
  kepala: {
    nomorAnggota: string
    namaLengkap: string
    jenisKelamin: JenisKelamin | null
    tempatLahir: string
    tanggalLahir: string
    alamat: string
    noHp: string
    statusPernikahan: string
    baptisan: boolean | null
    tanggalBaptis: string | null
    sidi: boolean | null
    tanggalSidi: string | null
  }
  anggota: AnggotaPadaLembar[]
}

export type PandanganJemaat = {
  diri: ProfilDiri
  lembar: LembarKeluarga | null
  permintaanMasuk: Array<{
    hubunganId: string
    nomorKepala: string
    hubungan: HubunganKeluarga
  }>
  permintaanKeluar: Array<{
    hubunganId: string
    nomorAnggota: string
    hubungan: HubunganKeluarga
  }>
}

function kepalaLembar(profil: ProfilDiri, tanggalSendiri: boolean): LembarKeluarga['kepala'] {
  return {
    nomorAnggota: profil.nomorAnggota,
    namaLengkap: profil.namaLengkap,
    jenisKelamin: profil.jenisKelamin,
    tempatLahir: profil.tempatLahir,
    tanggalLahir: tanggalSendiri ? profil.tanggalLahir : '',
    alamat: profil.alamat,
    noHp: profil.noHp,
    statusPernikahan: profil.statusPernikahan,
    baptisan: profil.baptisan,
    tanggalBaptis: profil.tanggalBaptis,
    sidi: profil.sidi,
    tanggalSidi: profil.tanggalSidi,
  }
}

function barisKeAnggota(
  baris: BarisKeluarga,
  profil: ProfilDiri | undefined,
): AnggotaPadaLembar {
  if (baris.anggotaId && profil) {
    return {
      hubunganId: baris.id,
      hubungan: baris.hubungan,
      nomorAnggota: profil.nomorAnggota,
      namaLengkap: profil.namaLengkap,
      jenisKelamin: profil.jenisKelamin,
      tempatLahir: profil.tempatLahir,
      tanggalLahir: null,
      alamat: profil.alamat,
      noHp: profil.noHp,
      baptisan: profil.baptisan,
      tanggalBaptis: profil.tanggalBaptis,
      sidi: profil.sidi,
      tanggalSidi: profil.tanggalSidi,
    }
  }
  return {
    hubunganId: baris.id,
    hubungan: baris.hubungan,
    nomorAnggota: null,
    namaLengkap: baris.namaLengkap,
    jenisKelamin: baris.jenisKelamin,
    tempatLahir: baris.tempatLahir,
    tanggalLahir: baris.tanggalLahir,
    alamat: null,
    noHp: null,
    baptisan: baris.baptisan,
    tanggalBaptis: baris.tanggalBaptis,
    sidi: baris.sidi,
    tanggalSidi: baris.tanggalSidi,
  }
}

export function susunPandangan(input: {
  diri: ProfilDiri
  keluarga: Keluarga[]
  baris: BarisKeluarga[]
  profil: ProfilDiri[]
}): PandanganJemaat {
  const profilId = new Map(input.profil.map((orang) => [orang.id, orang]))
  const sebagaiKepala = input.keluarga.find((item) => item.kepalaId === input.diri.id) ?? null
  const aktifSaya =
    input.baris.find((item) => item.anggotaId === input.diri.id && item.status === 'aktif') ??
    null
  const keluargaTerlihat = sebagaiKepala ?? input.keluarga.find((item) => item.id === aktifSaya?.keluargaId) ?? null

  let lembar: LembarKeluarga | null = null
  if (keluargaTerlihat) {
    const kepala = profilId.get(keluargaTerlihat.kepalaId)
    if (kepala) {
      const anggota = input.baris
        .filter(
          (item) =>
            item.keluargaId === keluargaTerlihat.id &&
            item.status === 'aktif' &&
            item.anggotaId !== input.diri.id,
        )
        .sort((a, b) => a.urutan - b.urutan)
        .map((item) => barisKeAnggota(item, item.anggotaId ? profilId.get(item.anggotaId) : undefined))
      lembar = {
        keluargaId: keluargaTerlihat.id,
        kepala: kepalaLembar(kepala, kepala.id === input.diri.id),
        anggota,
      }
    }
  }

  const permintaanMasuk = input.baris
    .filter((item) => item.anggotaId === input.diri.id && item.status === 'menunggu')
    .flatMap((item) => {
      const keluarga = input.keluarga.find((kel) => kel.id === item.keluargaId)
      const kepala = keluarga ? profilId.get(keluarga.kepalaId) : undefined
      if (!kepala) return []
      return [{ hubunganId: item.id, nomorKepala: kepala.nomorAnggota, hubungan: item.hubungan }]
    })

  const permintaanKeluar = sebagaiKepala
    ? input.baris
        .filter((item) => item.keluargaId === sebagaiKepala.id && item.status === 'menunggu')
        .map((item) => ({
          hubunganId: item.id,
          nomorAnggota: item.nomorDitaut ?? '',
          hubungan: item.hubungan,
        }))
    : []

  return { diri: input.diri, lembar, permintaanMasuk, permintaanKeluar }
}

export function bolehMenyetujui(input: {
  penjawabId: string
  baris: { anggotaId: string | null; status: StatusHubungan } | null
  penjawabAdalahKepala: boolean
  sudahAktifDiKeluargaLain: boolean
}): { ok: true } | { ok: false; pesan: string } {
  if (!input.baris || input.baris.anggotaId !== input.penjawabId) {
    return { ok: false, pesan: 'Permintaan tidak ditemukan.' }
  }
  if (input.baris.status === 'aktif') return { ok: true }
  if (input.baris.status !== 'menunggu') {
    return { ok: false, pesan: 'Permintaan tidak ditemukan.' }
  }
  if (input.penjawabAdalahKepala) {
    return { ok: false, pesan: 'Anda sudah menjadi kepala keluarga.' }
  }
  if (input.sudahAktifDiKeluargaLain) {
    return { ok: false, pesan: 'Anda sudah terhubung dengan satu keluarga.' }
  }
  return { ok: true }
}
