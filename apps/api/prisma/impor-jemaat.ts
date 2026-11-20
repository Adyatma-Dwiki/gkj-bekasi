import { PrismaClient, Prisma } from '@prisma/client'
import { hashSandiTanggal } from '../src/sandi'

const prisma = new PrismaClient()

const peranLama: Record<number, string> = {
  1: 'kepala',
  2: 'pasangan',
  3: 'anak',
  4: 'saudara',
  5: 'lain',
}

const klasifikasiLama: Record<number, string> = {
  1: 'warga',
  2: 'titipan',
  3: 'tamu',
  5: 'calon',
}

type Orang = {
  nomor: number
  nama: string
  kelamin: string | null
  tempatLahir: string
  tanggalLahir: string
  alamat: string
  kota: string
  provinsi: string
  email: string
  noHp: string
  klasifikasi: string
  peran: string | null
  tanggalMasuk: string | null
  keluargaLama: number
}

type Rumah = {
  nomor: number
  nama: string
  alamat: string
  kota: string
  provinsi: string
  kodePos: string
  telepon: string
  wilayah: string
  status: string
  tanggalNikah: string | null
}

type BarisOrang = {
  per_id: number
  per_firstname: string | null
  per_middlename: string | null
  per_lastname: string | null
  per_suffix: string | null
  per_address1: string | null
  per_address2: string | null
  per_city: string | null
  per_state: string | null
  per_homephone: string | null
  per_cellphone: string | null
  per_email: string | null
  per_workemail: string | null
  per_birthmonth: number
  per_birthday: number
  per_birthyear: number | null
  per_membershipdate: Date | null
  per_gender: number
  per_fmr_id: number
  per_cls_id: number
  per_fam_id: number
}

type BarisRumah = {
  fam_id: number
  fam_name: string | null
  fam_address1: string | null
  fam_address2: string | null
  fam_city: string | null
  fam_state: string | null
  fam_zip: string | null
  fam_homephone: string | null
  fam_workphone: string | null
  fam_email: string | null
  fam_weddingdate: Date | null
}

function teks(nilai: string | null | undefined): string {
  return (nilai ?? '').trim()
}

function tanggalIso(nilai: Date | null): string | null {
  if (!nilai) return null
  const iso = nilai.toISOString().slice(0, 10)
  return iso.startsWith('0000') ? null : iso
}

function lahir(bulan: number, hari: number, tahun: number | null): string {
  if (!bulan || !hari || !tahun || tahun < 1900) return ''
  return `${tahun}-${String(bulan).padStart(2, '0')}-${String(hari).padStart(2, '0')}`
}

function statusKeluarga(nilai: string | null): string {
  const kata = teks(nilai).toLowerCase()
  if (kata.includes('pindah')) return 'pindah'
  if (kata.includes('non')) return 'nonaktif'
  return 'aktif'
}

function orangDari(baris: BarisOrang): Orang {
  const nama = [baris.per_firstname, baris.per_middlename, baris.per_lastname, baris.per_suffix]
    .map(teks)
    .filter(Boolean)
    .join(' ')
  const surelKerja = teks(baris.per_workemail)
  const tempat = surelKerja.includes('@') ? '' : surelKerja
  const hp = teks(baris.per_cellphone) || teks(baris.per_homephone)
  return {
    nomor: baris.per_id,
    nama,
    kelamin: baris.per_gender === 1 ? 'laki-laki' : baris.per_gender === 2 ? 'perempuan' : null,
    tempatLahir: tempat,
    tanggalLahir: lahir(baris.per_birthmonth, baris.per_birthday, baris.per_birthyear),
    alamat: [baris.per_address1, baris.per_address2].map(teks).filter(Boolean).join(', '),
    kota: teks(baris.per_city),
    provinsi: teks(baris.per_state),
    email: teks(baris.per_email).includes('@') ? teks(baris.per_email) : '',
    noHp: hp === 'BBBR' ? '' : hp,
    klasifikasi: klasifikasiLama[baris.per_cls_id] ?? 'warga',
    peran: peranLama[baris.per_fmr_id] ?? null,
    tanggalMasuk: tanggalIso(baris.per_membershipdate),
    keluargaLama: baris.per_fam_id || 0,
  }
}

function rumahDari(baris: BarisRumah): Rumah {
  return {
    nomor: baris.fam_id,
    nama: teks(baris.fam_name),
    alamat: [baris.fam_address1, baris.fam_address2].map(teks).filter(Boolean).join(', '),
    kota: teks(baris.fam_city),
    provinsi: teks(baris.fam_state),
    kodePos: teks(baris.fam_zip),
    telepon: teks(baris.fam_homephone),
    wilayah: teks(baris.fam_workphone),
    status: statusKeluarga(baris.fam_email),
    tanggalNikah: tanggalIso(baris.fam_weddingdate),
  }
}

async function skemaArsipAda(): Promise<boolean> {
  const baris = await prisma.$queryRaw<{ ada: boolean }[]>`
    SELECT EXISTS(
      SELECT 1 FROM information_schema.tables
      WHERE table_schema = 'arsip' AND table_name = 'person_per'
    ) AS ada
  `
  return Boolean(baris[0]?.ada)
}

async function bacaDariArsip(): Promise<{ orang: Orang[]; rumah: Rumah[] }> {
  const orangBaris = await prisma.$queryRaw<BarisOrang[]>`
    SELECT
      per_id, per_firstname, per_middlename, per_lastname, per_suffix,
      per_address1, per_address2, per_city, per_state,
      per_homephone, per_cellphone, per_email, per_workemail,
      per_birthmonth, per_birthday, per_birthyear, per_membershipdate,
      per_gender, per_fmr_id, per_cls_id, per_fam_id
    FROM arsip.person_per
    ORDER BY per_id
  `
  const rumahBaris = await prisma.$queryRaw<BarisRumah[]>`
    SELECT
      fam_id, fam_name, fam_address1, fam_address2, fam_city, fam_state, fam_zip,
      fam_homephone, fam_workphone, fam_email, fam_weddingdate
    FROM arsip.family_fam
    ORDER BY fam_id
  `
  return {
    orang: orangBaris.map(orangDari),
    rumah: rumahBaris.map(rumahDari),
  }
}

async function main() {
  if (!(await skemaArsipAda())) {
    console.error('Skema arsip.person_per belum ada. Muat dump ChurchCRM ke arsip dulu.')
    process.exit(1)
  }

  const { orang, rumah } = await bacaDariArsip()
  console.log(`Terbaca ${orang.length} jemaat dan ${rumah.length} keluarga dari arsip.`)
  const idOrang = new Map<number, string>()

  for (const item of orang) {
    const hash = item.tanggalLahir ? hashSandiTanggal(item.tanggalLahir) : null
    const data: Prisma.AnggotaUpdateInput = {
      namaLengkap: item.nama,
      jenisKelamin: item.kelamin,
      tempatLahir: item.tempatLahir,
      tanggalLahir: item.tanggalLahir,
      alamat: item.alamat,
      kota: item.kota,
      provinsi: item.provinsi,
      email: item.email,
      noHp: item.noHp,
      klasifikasi: item.klasifikasi,
      peranKeluarga: item.peran,
      tanggalMasuk: item.tanggalMasuk,
      nomorLama: item.nomor,
      kepalaKeluarga: item.peran === 'kepala' ? 'ya' : item.peran ? 'tidak' : null,
      ...(hash ? { kataSandiHash: hash } : {}),
    }
    const simpan = await prisma.anggota.upsert({
      where: { nomorAnggota: String(item.nomor) },
      create: {
        nomorAnggota: String(item.nomor),
        tanggalLahir: item.tanggalLahir,
        ...(data as Prisma.AnggotaCreateInput),
      },
      update: data,
    })
    idOrang.set(item.nomor, simpan.id)
  }

  const kepala = new Map<number, Orang>()
  for (const item of orang) {
    if (item.peran !== 'kepala' || !item.keluargaLama) continue
    if (!kepala.has(item.keluargaLama)) kepala.set(item.keluargaLama, item)
  }

  let keluarga = 0
  let tanpaKepala = 0
  for (const item of rumah) {
    let ketua = kepala.get(item.nomor)
    if (!ketua) {
      const cadangan = orang.find((satu) => satu.keluargaLama === item.nomor)
      if (cadangan) ketua = { ...cadangan, peran: 'kepala' }
    }
    const ketuaId = ketua ? idOrang.get(ketua.nomor) : undefined
    if (!ketuaId || !ketua) {
      tanpaKepala++
      continue
    }
    const simpan = await prisma.keluarga.upsert({
      where: { nomorLama: item.nomor },
      create: {
        nomorLama: item.nomor,
        nama: item.nama || ketua.nama,
        alamat: item.alamat,
        kota: item.kota,
        provinsi: item.provinsi,
        kodePos: item.kodePos,
        telepon: item.telepon,
        wilayah: item.wilayah,
        status: item.status,
        tanggalNikah: item.tanggalNikah,
        kepalaId: ketuaId,
      },
      update: {
        nama: item.nama || ketua.nama,
        alamat: item.alamat,
        kota: item.kota,
        provinsi: item.provinsi,
        kodePos: item.kodePos,
        telepon: item.telepon,
        wilayah: item.wilayah,
        status: item.status,
        tanggalNikah: item.tanggalNikah,
        kepalaId: ketuaId,
      },
    })
    const warga = orang.filter((satu) => satu.keluargaLama === item.nomor)
    for (const satu of warga) {
      const id = idOrang.get(satu.nomor)
      if (!id) continue
      const alamat = satu.alamat || item.alamat
      await prisma.anggota.update({
        where: { id },
        data: {
          keluargaId: simpan.id,
          alamat,
          kota: satu.kota || item.kota,
          provinsi: satu.provinsi || item.provinsi,
          kelompok: item.wilayah,
          peranKeluarga: satu.nomor === ketua.nomor ? 'kepala' : satu.peran,
          kepalaKeluarga: satu.nomor === ketua.nomor ? 'ya' : satu.peran ? 'tidak' : null,
        },
      })
    }
    keluarga++
  }
  console.log(`Tersimpan ${orang.length} jemaat dan ${keluarga} keluarga.`)
  if (tanpaKepala > 0) console.log(`Dilewati ${tanpaKepala} keluarga tanpa anggota.`)
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (galat) => {
    console.error(galat)
    await prisma.$disconnect()
    process.exit(1)
  })
