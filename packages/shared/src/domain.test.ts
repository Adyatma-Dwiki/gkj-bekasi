import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { gabungJadwal, type Agenda, type Rutin } from './jadwal'
import { bolehMenyetujui, susunPandangan, type BarisKeluarga, type ProfilDiri } from './jemaat'
import { normalisasiSandiJemaat, normalisasiTanggalLahir, sandiCocok, sandiDariTanggal, tanggalWib } from './tanggal'

const rutinMinggu: Rutin = {
  id: 'r1',
  nama: 'Kebaktian Umum I',
  hari: 0,
  jamMulai: '06:00',
  jamSelesai: '08:00',
  tempat: 'Ruang induk',
  bahasaIbadah: 'indonesia',
  catatan: null,
  aktif: true,
}

const rutinKamis: Rutin = {
  ...rutinMinggu,
  id: 'r2',
  nama: 'Persekutuan doa',
  hari: 4,
  jamMulai: '19:00',
}

function profil(ganti: Partial<ProfilDiri> & Pick<ProfilDiri, 'id' | 'nomorAnggota'>): ProfilDiri {
  return {
    tanggalLahir: '1990-01-15',
    kepalaKeluarga: null,
    namaLengkap: '',
    namaPanggilan: '',
    pekerjaan: '',
    klasifikasi: 'warga',
    kelompok: '',
    jenisKelamin: null,
    tempatLahir: '',
    alamat: '',
    noHp: '',
    statusDalamKeluarga: null,
    statusPernikahan: '',
    baptisan: null,
    tanggalBaptis: null,
    sidi: null,
    tanggalSidi: null,
    ...ganti,
  }
}

describe('tanggal WIB dan sandi lahir', () => {
  it('memisahkan 23.30 dan 00.30 WIB', () => {
    assert.equal(tanggalWib(new Date('2026-10-22T16:30:00Z')), '2026-10-22')
    assert.equal(tanggalWib(new Date('2026-10-22T17:30:00Z')), '2026-10-23')
  })

  it('menerima DDMMYYYY dan tanggal bertanda pisah', () => {
    assert.equal(normalisasiTanggalLahir('25081995'), '1995-08-25')
    assert.equal(normalisasiTanggalLahir('25-08-1995'), '1995-08-25')
    assert.equal(normalisasiTanggalLahir('25/08/1995'), '1995-08-25')
    assert.equal(normalisasiTanggalLahir('31021995'), null)
    assert.equal(sandiDariTanggal('1995-08-25'), '250895')
    assert.equal(sandiDariTanggal('1990-01-15'), '150190')
    assert.equal(normalisasiSandiJemaat('25-08-95'), '250895')
    assert.equal(normalisasiSandiJemaat('290200'), '290200')
    assert.equal(normalisasiSandiJemaat('290201'), null)
    assert.equal(normalisasiSandiJemaat('25081995'), null)
    assert.equal(sandiCocok('1995-08-25', '250895'), true)
    assert.equal(sandiCocok('1995-08-25', '25-08-95'), true)
    assert.equal(sandiCocok('1995-08-25', '25081995'), false)
    assert.equal(sandiCocok('1995-08-25', '260895'), false)
  })
})

describe('gabungan jadwal', () => {
  const agenda: Agenda = {
    id: 'a1',
    tanggal: '2026-10-22',
    nama: 'Latihan koor',
    jamMulai: '18:00',
    jamSelesai: null,
    tempat: 'Ruang serba guna',
    catatan: null,
    status: 'terbit',
  }

  it('menggabungkan rutin hari itu dan agenda, lalu mengurutkan jam', () => {
    const hasil = gabungJadwal({
      tanggal: '2026-10-22',
      rutin: [rutinMinggu, rutinKamis],
      agenda: [agenda],
      pembatalan: [],
    })
    assert.deepEqual(
      hasil.berlangsung.map((item) => item.nama),
      ['Latihan koor', 'Persekutuan doa'],
    )
    assert.equal(hasil.dibatalkan.length, 0)
  })

  it('menyembunyikan draf dan rutin hari lain', () => {
    const hasil = gabungJadwal({
      tanggal: '2026-10-25',
      rutin: [rutinMinggu, { ...rutinMinggu, id: 'mati', aktif: false }],
      agenda: [{ ...agenda, tanggal: '2026-10-25', status: 'draf' }],
      pembatalan: [],
    })
    assert.deepEqual(
      hasil.berlangsung.map((item) => item.id),
      ['r1'],
    )
  })

  it('memindahkan item yang dibatalkan beserta alasannya', () => {
    const hasil = gabungJadwal({
      tanggal: '2026-10-22',
      rutin: [rutinKamis],
      agenda: [agenda],
      pembatalan: [{ tanggal: '2026-10-22', rutinId: 'r2', agendaId: null, alasan: 'Pendeta berhalangan' }],
    })
    assert.equal(hasil.berlangsung.length, 1)
    assert.equal(hasil.dibatalkan[0]?.nama, 'Persekutuan doa')
    assert.equal(hasil.dibatalkan[0]?.alasan, 'Pendeta berhalangan')
  })
})

describe('pandangan jemaat', () => {
  const kepala = profil({
    id: 'a',
    nomorAnggota: '1001',
    kepalaKeluarga: 'ya',
    namaLengkap: 'Kepala',
    alamat: 'Jl. Jatiluhur',
    noHp: '08111',
  })
  const pasangan = profil({
    id: 'b',
    nomorAnggota: '1002',
    namaLengkap: 'Rahasia Pasangan',
    tanggalLahir: '1992-03-20',
    alamat: 'Alamat pasangan',
    noHp: '08222',
  })
  const luar = profil({
    id: 'c',
    nomorAnggota: '1003',
    namaLengkap: 'Orang Luar',
    alamat: 'Alamat luar',
  })

  const keluarga = [{ id: 'kel-1', kepalaId: 'a' }]

  function baris(ganti: Partial<BarisKeluarga> & Pick<BarisKeluarga, 'id' | 'status'>): BarisKeluarga {
    return {
      keluargaId: 'kel-1',
      anggotaId: null,
      nomorDitaut: null,
      hubungan: 'anak',
      namaLengkap: '',
      jenisKelamin: null,
      tempatLahir: '',
      tanggalLahir: null,
      baptisan: null,
      tanggalBaptis: null,
      sidi: null,
      tanggalSidi: null,
      urutan: 1,
      ...ganti,
    }
  }

  it('dua warga tanpa hubungan tidak saling memuat', () => {
    const lihatKepala = susunPandangan({
      diri: kepala,
      keluarga,
      baris: [],
      profil: [kepala, pasangan, luar],
    })
    const lihatLuar = susunPandangan({
      diri: luar,
      keluarga,
      baris: [],
      profil: [kepala, pasangan, luar],
    })
    const teksKepala = JSON.stringify(lihatKepala)
    const teksLuar = JSON.stringify(lihatLuar)
    assert.equal(teksKepala.includes('Rahasia Pasangan'), false)
    assert.equal(teksKepala.includes('Orang Luar'), false)
    assert.equal(teksLuar.includes('Jl. Jatiluhur'), false)
    assert.equal(teksLuar.includes('1001'), false)
    assert.equal(lihatLuar.lembar, null)
  })

  it('hubungan menunggu hanya membuka nomor, bukan data pribadi', () => {
    const menunggu = baris({
      id: 'h1',
      status: 'menunggu',
      anggotaId: 'b',
      nomorDitaut: '1002',
      hubungan: 'pasangan',
      namaLengkap: 'Jangan tampil',
    })
    const lihatKepala = susunPandangan({
      diri: kepala,
      keluarga,
      baris: [menunggu],
      profil: [kepala, pasangan],
    })
    const lihatPasangan = susunPandangan({
      diri: pasangan,
      keluarga,
      baris: [menunggu],
      profil: [kepala, pasangan],
    })
    assert.deepEqual(lihatKepala.permintaanKeluar, [
      { hubunganId: 'h1', nomorAnggota: '1002', hubungan: 'pasangan' },
    ])
    assert.equal(JSON.stringify(lihatKepala).includes('Rahasia Pasangan'), false)
    assert.equal(JSON.stringify(lihatKepala).includes('08222'), false)
    assert.equal(lihatPasangan.lembar, null)
    assert.deepEqual(lihatPasangan.permintaanMasuk, [
      { hubunganId: 'h1', nomorKepala: '1001', hubungan: 'pasangan' },
    ])
    assert.equal(JSON.stringify(lihatPasangan).includes('Jl. Jatiluhur'), false)
    assert.equal(JSON.stringify(lihatPasangan).includes('08111'), false)
  })

  it('hubungan aktif membuka satu lembar yang sama, dan orang luar tetap buta', () => {
    const aktif = baris({
      id: 'h1',
      status: 'aktif',
      anggotaId: 'b',
      nomorDitaut: '1002',
      hubungan: 'pasangan',
    })
    const anak = baris({
      id: 'h2',
      status: 'aktif',
      hubungan: 'anak',
      namaLengkap: 'Anak Tanpa Nomor',
      tanggalLahir: '2015-06-01',
      urutan: 2,
    })
    const bersama = { keluarga, baris: [aktif, anak], profil: [kepala, pasangan, luar] }
    const lihatKepala = susunPandangan({ diri: kepala, ...bersama })
    const lihatPasangan = susunPandangan({ diri: pasangan, ...bersama })
    const lihatLuar = susunPandangan({ diri: luar, ...bersama })
    assert.equal(lihatKepala.lembar?.anggota.some((item) => item.namaLengkap === 'Rahasia Pasangan'), true)
    assert.equal(lihatKepala.lembar?.anggota.find((item) => item.nomorAnggota === '1002')?.tanggalLahir, null)
    assert.equal(JSON.stringify(lihatKepala).includes('1992-03-20'), false)
    assert.equal(lihatPasangan.lembar?.kepala.tanggalLahir, '')
    assert.equal(JSON.stringify(lihatPasangan).includes('1990-01-15'), false)
    assert.equal(lihatKepala.lembar?.anggota.find((item) => item.namaLengkap === 'Anak Tanpa Nomor')?.tanggalLahir, '2015-06-01')
    assert.equal(lihatPasangan.lembar?.kepala.alamat, 'Jl. Jatiluhur')
    assert.equal(
      lihatPasangan.lembar?.anggota.some((item) => item.namaLengkap === 'Anak Tanpa Nomor'),
      true,
    )
    assert.equal(JSON.stringify(lihatLuar).includes('Anak Tanpa Nomor'), false)
    assert.equal(JSON.stringify(lihatLuar).includes('Rahasia Pasangan'), false)
    assert.equal(lihatLuar.lembar, null)
  })

  it('penolakan kembali seperti tidak ada hubungan', () => {
    const ditolak = baris({
      id: 'h1',
      status: 'ditolak',
      anggotaId: 'b',
      nomorDitaut: '1002',
      hubungan: 'pasangan',
    })
    const lihat = susunPandangan({
      diri: pasangan,
      keluarga,
      baris: [ditolak],
      profil: [kepala, pasangan],
    })
    assert.equal(lihat.lembar, null)
    assert.equal(lihat.permintaanMasuk.length, 0)
  })
})

describe('persetujuan hubungan', () => {
  it('menolak orang yang bukan pemilik permintaan', () => {
    const hasil = bolehMenyetujui({
      penjawabId: 'c',
      baris: { anggotaId: 'b', status: 'menunggu' },
      penjawabAdalahKepala: false,
      sudahAktifDiKeluargaLain: false,
    })
    assert.equal(hasil.ok, false)
  })

  it('menolak kepala keluarga dan anggota yang sudah aktif di keluarga lain', () => {
    const dasar = {
      penjawabId: 'b',
      baris: { anggotaId: 'b', status: 'menunggu' as const },
      sudahAktifDiKeluargaLain: false,
    }
    assert.equal(bolehMenyetujui({ ...dasar, penjawabAdalahKepala: true }).ok, false)
    assert.equal(
      bolehMenyetujui({ ...dasar, penjawabAdalahKepala: false, sudahAktifDiKeluargaLain: true }).ok,
      false,
    )
  })

  it('mengizinkan pemilik permintaan yang belum punya keluarga', () => {
    const hasil = bolehMenyetujui({
      penjawabId: 'b',
      baris: { anggotaId: 'b', status: 'menunggu' },
      penjawabAdalahKepala: false,
      sudahAktifDiKeluargaLain: false,
    })
    assert.equal(hasil.ok, true)
  })
})
