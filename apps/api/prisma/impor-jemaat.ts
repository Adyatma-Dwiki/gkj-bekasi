import { createReadStream } from 'node:fs'
import { createInterface } from 'node:readline'
import { PrismaClient } from '@prisma/client'
import { hashSandiTanggal } from '../src/sandi'

const berkas = process.argv[2]
if (!berkas) {
  console.error('Pakai: tsx prisma/impor-jemaat.ts <dump.sql>')
  process.exit(1)
}

const prisma = new PrismaClient()

type Nilai = string | null

const peranLama: Record<string, string> = {
  '1': 'kepala',
  '2': 'pasangan',
  '3': 'anak',
  '4': 'saudara',
  '5': 'lain',
}

const klasifikasiLama: Record<string, string> = {
  '1': 'warga',
  '2': 'titipan',
  '3': 'tamu',
  '5': 'calon',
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

function tanggal(nilai: Nilai): string | null {
  if (!nilai || nilai.startsWith('0000')) return null
  return /^\d{4}-\d{2}-\d{2}$/.test(nilai) ? nilai : null
}

function teks(nilai: Nilai): string {
  return (nilai ?? '').trim()
}

function lahir(bulan: Nilai, hari: Nilai, tahun: Nilai): string {
  const b = Number(bulan)
  const h = Number(hari)
  const t = Number(tahun)
  if (!b || !h || !t || t < 1900) return ''
  const iso = `${t}-${String(b).padStart(2, '0')}-${String(h).padStart(2, '0')}`
  return tanggal(iso) ?? ''
}

function statusKeluarga(nilai: Nilai): string {
  const kata = teks(nilai).toLowerCase()
  if (kata.includes('pindah')) return 'pindah'
  if (kata.includes('non')) return 'nonaktif'
  return 'aktif'
}

function pecah(baris: string): Nilai[] {
  const hasil: Nilai[] = []
  let sekarang = ''
  let kutip = false
  let mulai = baris.startsWith('(') ? 1 : 0
  let akhir = baris.length
  const rapi = baris.trimEnd()
  if (rapi.endsWith(';')) akhir = rapi.length - 1
  if (baris[akhir - 1] === ',') akhir -= 1
  if (baris[akhir - 1] === ')') akhir -= 1
  for (let i = mulai; i < akhir; i++) {
    const huruf = baris[i]
    if (kutip) {
      if (huruf === '\\' && (baris[i + 1] === "'" || baris[i + 1] === '\\')) {
        sekarang += baris[i + 1]
        i++
        continue
      }
      if (huruf === "'" && baris[i + 1] === "'") {
        sekarang += "'"
        i++
        continue
      }
      if (huruf === "'") {
        kutip = false
        continue
      }
      sekarang += huruf
      continue
    }
    if (huruf === "'") {
      kutip = true
      continue
    }
    if (huruf === ',') {
      hasil.push(sekarang.trim() === 'NULL' ? null : sekarang.trim())
      sekarang = ''
      continue
    }
    sekarang += huruf
  }
  hasil.push(sekarang.trim() === 'NULL' ? null : sekarang.trim())
  return hasil
}

function orangDari(kolom: Nilai[]): Orang {
  const nama = [kolom[2], kolom[3], kolom[4], kolom[5]].map(teks).filter(Boolean).join(' ')
  const surelKerja = teks(kolom[16])
  const tempat = surelKerja.includes('@') ? '' : surelKerja
  const hp = teks(kolom[14]) || teks(kolom[12])
  return {
    nomor: Number(kolom[0]),
    nama,
    kelamin: kolom[21] === '1' ? 'laki-laki' : kolom[21] === '2' ? 'perempuan' : null,
    tempatLahir: tempat,
    tanggalLahir: lahir(kolom[17], kolom[18], kolom[19]),
    alamat: [kolom[6], kolom[7]].map(teks).filter(Boolean).join(', '),
    kota: teks(kolom[8]),
    provinsi: teks(kolom[9]),
    email: teks(kolom[15]).includes('@') ? teks(kolom[15]) : '',
    noHp: hp === 'BBBR' ? '' : hp,
    klasifikasi: klasifikasiLama[teks(kolom[23])] ?? 'warga',
    peran: peranLama[teks(kolom[22])] ?? null,
    tanggalMasuk: tanggal(kolom[20]),
    keluargaLama: Number(kolom[24]) || 0,
  }
}

function rumahDari(kolom: Nilai[]): Rumah {
  return {
    nomor: Number(kolom[0]),
    nama: teks(kolom[1]),
    alamat: [kolom[2], kolom[3]].map(teks).filter(Boolean).join(', '),
    kota: teks(kolom[4]),
    provinsi: teks(kolom[5]),
    kodePos: teks(kolom[6]),
    telepon: teks(kolom[8]),
    wilayah: teks(kolom[9]),
    status: statusKeluarga(kolom[11]),
    tanggalNikah: tanggal(kolom[12]),
  }
}

async function baca(): Promise<{ orang: Orang[]; rumah: Rumah[] }> {
  const orang: Orang[] = []
  const rumah: Rumah[] = []
  let sasaran: 'orang' | 'rumah' | null = null
  let buf = ''
  const masukan = createInterface({ input: createReadStream(berkas), crlfDelay: Infinity })
  for await (const baris of masukan) {
    if (baris.startsWith('INSERT INTO `person_per`')) {
      sasaran = 'orang'
      buf = ''
      continue
    }
    if (baris.startsWith('INSERT INTO `family_fam`')) {
      sasaran = 'rumah'
      buf = ''
      continue
    }
    if (!sasaran) continue
    if (baris.startsWith('INSERT INTO `') || baris.startsWith('CREATE TABLE')) {
      sasaran = null
      buf = ''
      continue
    }
    buf += baris
    if (!buf.trim().endsWith(',') && !buf.trim().endsWith(';')) continue
    const kolom = pecah(buf.trim())
    buf = ''
    if (sasaran === 'orang' && kolom.length > 24) orang.push(orangDari(kolom))
    if (sasaran === 'rumah' && kolom.length > 12) rumah.push(rumahDari(kolom))
    if (baris.trim().endsWith(';')) sasaran = null
  }
  return { orang, rumah }
}

async function main() {
  const { orang, rumah } = await baca()
  console.log(`Terbaca ${orang.length} jemaat dan ${rumah.length} keluarga.`)
  const idOrang = new Map<number, string>()

  for (const item of orang) {
    const hash = item.tanggalLahir ? hashSandiTanggal(item.tanggalLahir) : null
    const data = {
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
      create: { nomorAnggota: String(item.nomor), tanggalLahir: item.tanggalLahir, ...data },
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
  for (const item of rumah) {
    let ketua = kepala.get(item.nomor)
    if (!ketua) {
      ketua = orang.find((orang) => orang.keluargaLama === item.nomor)
      if (ketua) ketua = { ...ketua, peran: 'kepala' }
    }
    const ketuaId = ketua ? idOrang.get(ketua.nomor) : undefined
    if (!ketuaId) continue
    const simpan = await prisma.keluarga.upsert({
      where: { nomorLama: item.nomor },
      create: {
        nomorLama: item.nomor,
        nama: item.nama || ketua!.nama,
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
        nama: item.nama || ketua!.nama,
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
    const warga = orang.filter((orang) => orang.keluargaLama === item.nomor)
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
          peranKeluarga: satu.nomor === ketua!.nomor ? 'kepala' : satu.peran,
          kepalaKeluarga: satu.nomor === ketua!.nomor ? 'ya' : satu.peran ? 'tidak' : null,
        },
      })
    }
    keluarga++
  }
  console.log(`Tersimpan ${orang.length} jemaat dan ${keluarga} keluarga.`)
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (galat) => {
    console.error(galat)
    await prisma.$disconnect()
    process.exit(1)
  })
