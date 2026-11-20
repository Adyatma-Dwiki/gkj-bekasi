import { HttpException, Inject, Injectable } from '@nestjs/common'
import {
  bolehMenyetujui,
  normalisasiSandiJemaat,
  normalisasiTanggalProfil,
  susunPandangan,
  type BarisKeluarga,
  type HubunganKeluarga,
  type JenisKelamin,
  type Keluarga,
  type PilihanKepala,
  type ProfilDiri,
  type StatusHubungan,
} from '@gkj/shared'
import { z } from 'zod'
import { Prisma } from '@prisma/client'
import { PrismaService } from './prisma.service'
import { cocokSandi, hashSandiTanggal } from './sandi'
import { buatToken } from './sesi'

const hubungan = z.enum(['pasangan', 'anak', 'orangtua', 'lain'])
const kelamin = z.enum(['laki-laki', 'perempuan'])
const klasifikasi = z.enum(['warga', 'titipan', 'tamu', 'calon'])

function klasifikasiAman(nilai: string): ProfilDiri['klasifikasi'] {
  return klasifikasi.safeParse(nilai).success ? (nilai as ProfilDiri['klasifikasi']) : 'warga'
}

const barisMasuk = z.object({
  id: z.string().optional(),
  nomorAnggota: z.string().optional(),
  hubungan,
  namaLengkap: z.string().optional(),
  jenisKelamin: kelamin.nullable().optional(),
  tempatLahir: z.string().optional(),
  tanggalLahir: z.string().nullable().optional(),
  baptisan: z.boolean().nullable().optional(),
  tanggalBaptis: z.string().nullable().optional(),
  sidi: z.boolean().nullable().optional(),
  tanggalSidi: z.string().nullable().optional(),
})

const simpanSchema = z.object({
  kepalaKeluarga: z.enum(['ya', 'tidak']),
  konfirmasiHapusKeluarga: z.boolean().optional(),
  namaLengkap: z.string().min(1),
  namaPanggilan: z.string().optional(),
  pekerjaan: z.string().optional(),
  klasifikasi: klasifikasi.optional(),
  kelompok: z.string().optional(),
  jenisKelamin: kelamin,
  tempatLahir: z.string().optional(),
  tanggalLahir: z.string(),
  alamat: z.string().optional(),
  noHp: z.string().optional(),
  statusDalamKeluarga: hubungan.nullable().optional(),
  statusPernikahan: z.string().optional(),
  baptisan: z.boolean().nullable().optional(),
  tanggalBaptis: z.string().nullable().optional(),
  sidi: z.boolean().nullable().optional(),
  tanggalSidi: z.string().nullable().optional(),
  anggotaKeluarga: z.array(barisMasuk).optional(),
})

type BarisInput = z.infer<typeof barisMasuk>

type AnggotaBaris = {
  id: string
  nomorAnggota: string
  tanggalLahir: string
  kepalaKeluarga: string | null
  namaLengkap: string
  namaPanggilan: string
  pekerjaan: string
  klasifikasi: string
  kelompok: string
  jenisKelamin: string | null
  tempatLahir: string
  alamat: string
  noHp: string
  statusDalamKeluarga: string | null
  statusPernikahan: string
  baptisan: boolean | null
  tanggalBaptis: string | null
  sidi: boolean | null
  tanggalSidi: string | null
}

function sebagaiProfil(baris: AnggotaBaris): ProfilDiri {
  return {
    id: baris.id,
    nomorAnggota: baris.nomorAnggota,
    tanggalLahir: baris.tanggalLahir,
    kepalaKeluarga: (baris.kepalaKeluarga as PilihanKepala | null) ?? null,
    namaLengkap: baris.namaLengkap,
    namaPanggilan: baris.namaPanggilan,
    pekerjaan: baris.pekerjaan,
    klasifikasi: klasifikasiAman(baris.klasifikasi),
    kelompok: baris.kelompok,
    jenisKelamin: (baris.jenisKelamin as JenisKelamin | null) ?? null,
    tempatLahir: baris.tempatLahir,
    alamat: baris.alamat,
    noHp: baris.noHp,
    statusDalamKeluarga: (baris.statusDalamKeluarga as HubunganKeluarga | null) ?? null,
    statusPernikahan: baris.statusPernikahan,
    baptisan: baris.baptisan,
    tanggalBaptis: baris.tanggalBaptis,
    sidi: baris.sidi,
    tanggalSidi: baris.tanggalSidi,
  }
}

function sebagaiBaris(baris: {
  id: string
  keluargaId: string
  anggotaId: string | null
  nomorDitaut: string | null
  status: string
  hubungan: string
  namaLengkap: string
  jenisKelamin: string | null
  tempatLahir: string
  tanggalLahir: string | null
  baptisan: boolean | null
  tanggalBaptis: string | null
  sidi: boolean | null
  tanggalSidi: string | null
  urutan: number
}): BarisKeluarga {
  return {
    ...baris,
    status: baris.status as StatusHubungan,
    hubungan: baris.hubungan as HubunganKeluarga,
    jenisKelamin: (baris.jenisKelamin as JenisKelamin | null) ?? null,
  }
}

@Injectable()
export class JemaatService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async masuk(nomorAnggota: string, tanggalLahir: string) {
    const anggota = await this.prisma.anggota.findUnique({
      where: { nomorAnggota: nomorAnggota.trim() },
    })
    const sandi = normalisasiSandiJemaat(tanggalLahir)
    if (!anggota || !sandi || !anggota.kataSandiHash || !cocokSandi(sandi, anggota.kataSandiHash)) {
      throw new HttpException({ pesan: 'Nomor anggota atau kata sandi tidak sesuai.' }, 401)
    }
    return { token: buatToken({ sub: anggota.id, jenis: 'jemaat' }) }
  }

  async saya(id: string) {
    return susunPandangan(await this.muat(id))
  }

  async simpan(id: string, mentah: unknown) {
    const hasil = simpanSchema.safeParse(mentah)
    if (!hasil.success) {
      throw new HttpException({ pesan: 'Isian belum lengkap.' }, 400)
    }
    const data = hasil.data
    const tanggalLahir = normalisasiTanggalProfil(data.tanggalLahir.trim())
    const hashTanggal = tanggalLahir ? hashSandiTanggal(tanggalLahir) : null
    if (!tanggalLahir || !hashTanggal) {
      throw new HttpException({ pesan: 'Tanggal lahir tidak berlaku.' }, 400)
    }
    if (data.kepalaKeluarga === 'tidak' && (data.anggotaKeluarga?.length ?? 0) > 0) {
      throw new HttpException({ pesan: 'Formulir pribadi tidak menerima anggota keluarga.' }, 400)
    }
    if (data.kepalaKeluarga === 'ya') {
      const sudah = await this.prisma.anggotaKeluarga.findFirst({
        where: { anggotaId: id, status: 'aktif' },
      })
      if (sudah) {
        throw new HttpException({ pesan: 'Anda sudah terhubung dengan satu keluarga.' }, 400)
      }
    }

    const diri = await this.prisma.anggota.findUnique({ where: { id } })
    if (!diri) throw new HttpException({ pesan: 'Silakan masuk.' }, 401)
    const keluargaLama = await this.prisma.keluarga.findUnique({ where: { kepalaId: id } })

    if (data.kepalaKeluarga === 'tidak' && keluargaLama && !data.konfirmasiHapusKeluarga) {
      throw new HttpException(
        { pesan: 'Mengganti jawaban membutuhkan konfirmasi karena daftar keluarga akan terhapus.' },
        400,
      )
    }

    await this.prisma.$transaction(async (tx) => {
      if (data.kepalaKeluarga === 'tidak' && keluargaLama) {
        await tx.keluarga.delete({ where: { id: keluargaLama.id } })
      }
      const nama = data.namaLengkap.trim()
      const alamat = (data.alamat ?? '').trim()
      const kelompok = (data.kelompok ?? '').trim()
      await tx.anggota.update({
        where: { id },
        data: {
          kepalaKeluarga: data.kepalaKeluarga,
          namaLengkap: nama,
          namaPanggilan: (data.namaPanggilan ?? '').trim(),
          pekerjaan: (data.pekerjaan ?? '').trim(),
          klasifikasi: data.klasifikasi ?? 'warga',
          kelompok,
          jenisKelamin: data.jenisKelamin,
          tempatLahir: (data.tempatLahir ?? '').trim(),
          tanggalLahir,
          kataSandiHash: hashTanggal,
          alamat,
          noHp: (data.noHp ?? '').trim(),
          peranKeluarga: data.kepalaKeluarga === 'ya' ? 'kepala' : (data.statusDalamKeluarga ?? null),
          statusDalamKeluarga: data.kepalaKeluarga === 'ya' ? null : (data.statusDalamKeluarga ?? null),
          statusPernikahan: data.kepalaKeluarga === 'ya' ? (data.statusPernikahan ?? '').trim() : '',
          baptisan: data.baptisan ?? null,
          tanggalBaptis: data.tanggalBaptis || null,
          sidi: data.sidi ?? null,
          tanggalSidi: data.tanggalSidi || null,
        },
      })
      if (data.kepalaKeluarga === 'ya') {
        const keluarga = await tx.keluarga.upsert({
          where: { kepalaId: id },
          create: { kepalaId: id, nama, alamat, wilayah: kelompok },
          update: { nama, alamat, wilayah: kelompok },
        })
        await tx.anggota.update({ where: { id }, data: { keluargaId: keluarga.id } })
        if (data.anggotaKeluarga) await this.gantiDaftar(tx, id, keluarga.id, data.anggotaKeluarga)
      }
    })

    return this.saya(id)
  }

  async setujui(id: string, hubunganId: string) {
    await this.jawab(id, hubunganId, 'aktif')
    return this.saya(id)
  }

  async tolak(id: string, hubunganId: string) {
    await this.jawab(id, hubunganId, 'ditolak')
    return this.saya(id)
  }

  private async jawab(id: string, hubunganId: string, tujuan: 'aktif' | 'ditolak') {
    const baris = await this.prisma.anggotaKeluarga.findUnique({ where: { id: hubunganId } })
    if (tujuan === 'ditolak') {
      if (!baris || baris.anggotaId !== id || baris.status === 'ditolak') {
        throw new HttpException({ pesan: 'Permintaan tidak ditemukan.' }, 404)
      }
      await this.prisma.anggotaKeluarga.update({ where: { id: hubunganId }, data: { status: 'ditolak' } })
      return
    }
    const [sebagaiKepala, aktifLain] = await Promise.all([
      this.prisma.keluarga.findUnique({ where: { kepalaId: id } }),
      this.prisma.anggotaKeluarga.findFirst({
        where: { anggotaId: id, status: 'aktif', NOT: { id: hubunganId } },
      }),
    ])
    const putusan = bolehMenyetujui({
      penjawabId: id,
      baris: baris
        ? { anggotaId: baris.anggotaId, status: baris.status as StatusHubungan }
        : null,
      penjawabAdalahKepala: Boolean(sebagaiKepala),
      sudahAktifDiKeluargaLain: Boolean(aktifLain),
    })
    if (!putusan.ok) throw new HttpException({ pesan: putusan.pesan }, 400)
    if (baris && baris.status === 'menunggu') {
      await this.prisma.anggotaKeluarga.update({ where: { id: hubunganId }, data: { status: 'aktif' } })
    }
  }

  private async gantiDaftar(
    tx: Prisma.TransactionClient,
    kepalaId: string,
    keluargaId: string,
    daftar: BarisInput[],
  ) {
    const ada = await tx.anggotaKeluarga.findMany({ where: { keluargaId } })
    const simpan = new Set<string>()
    for (const [urutan, item] of daftar.entries()) {
      const nomor = item.nomorAnggota?.trim() ?? ''
      if (item.id) {
        const lama = ada.find((baris) => baris.id === item.id)
        if (!lama || lama.keluargaId !== keluargaId) {
          throw new HttpException({ pesan: 'Anggota keluarga tidak ditemukan.' }, 400)
        }
        simpan.add(lama.id)
        if (lama.anggotaId) {
          await tx.anggotaKeluarga.update({
            where: { id: lama.id },
            data: { hubungan: item.hubungan, urutan },
          })
        } else {
          await tx.anggotaKeluarga.update({
            where: { id: lama.id },
            data: {
              hubungan: item.hubungan,
              namaLengkap: (item.namaLengkap ?? '').trim(),
              jenisKelamin: item.jenisKelamin ?? null,
              tempatLahir: (item.tempatLahir ?? '').trim(),
              tanggalLahir: item.tanggalLahir || null,
              baptisan: item.baptisan ?? null,
              tanggalBaptis: item.tanggalBaptis || null,
              sidi: item.sidi ?? null,
              tanggalSidi: item.tanggalSidi || null,
              status: 'aktif',
              urutan,
            },
          })
        }
        continue
      }
      if (nomor) {
        const tujuan = await tx.anggota.findUnique({ where: { nomorAnggota: nomor } })
        if (!tujuan) {
          throw new HttpException({ pesan: 'Nomor belum tercatat. Hubungi admin.' }, 400)
        }
        if (tujuan.id === kepalaId) {
          throw new HttpException({ pesan: 'Nomor itu adalah nomor Anda sendiri.' }, 400)
        }
        const sudah = ada.find((baris) => baris.anggotaId === tujuan.id)
        if (sudah) {
          simpan.add(sudah.id)
          await tx.anggotaKeluarga.update({
            where: { id: sudah.id },
            data: { hubungan: item.hubungan, urutan, nomorDitaut: nomor },
          })
          continue
        }
        const baru = await tx.anggotaKeluarga.create({
          data: {
            keluargaId,
            anggotaId: tujuan.id,
            nomorDitaut: nomor,
            status: 'menunggu',
            hubungan: item.hubungan,
            urutan,
          },
        })
        simpan.add(baru.id)
        continue
      }
      if (!(item.namaLengkap ?? '').trim()) {
        throw new HttpException({ pesan: 'Nama anggota keluarga masih kosong.' }, 400)
      }
      const baru = await tx.anggotaKeluarga.create({
        data: {
          keluargaId,
          status: 'aktif',
          hubungan: item.hubungan,
          namaLengkap: item.namaLengkap!.trim(),
          jenisKelamin: item.jenisKelamin ?? null,
          tempatLahir: (item.tempatLahir ?? '').trim(),
          tanggalLahir: item.tanggalLahir || null,
          baptisan: item.baptisan ?? null,
          tanggalBaptis: item.tanggalBaptis || null,
          sidi: item.sidi ?? null,
          tanggalSidi: item.tanggalSidi || null,
          urutan,
        },
      })
      simpan.add(baru.id)
    }
    const hapus = ada.filter((baris) => !simpan.has(baris.id)).map((baris) => baris.id)
    if (hapus.length > 0) {
      await tx.anggotaKeluarga.deleteMany({ where: { id: { in: hapus } } })
    }
  }

  private async muat(id: string) {
    const diri = await this.prisma.anggota.findUnique({ where: { id } })
    if (!diri) throw new HttpException({ pesan: 'Silakan masuk.' }, 401)
    const terkait = await this.prisma.anggotaKeluarga.findMany({
      where: { OR: [{ anggotaId: id }, { keluarga: { kepalaId: id } }] },
      select: { keluargaId: true },
    })
    const keluarga = await this.prisma.keluarga.findMany({
      where: {
        OR: [{ kepalaId: id }, { id: { in: terkait.map((item) => item.keluargaId) } }],
      },
    })
    const baris = await this.prisma.anggotaKeluarga.findMany({
      where: { keluargaId: { in: keluarga.map((item) => item.id) } },
    })
    const profilId = new Set<string>([id, ...keluarga.map((item) => item.kepalaId)])
    for (const item of baris) {
      if (item.anggotaId) profilId.add(item.anggotaId)
    }
    const profil = await this.prisma.anggota.findMany({ where: { id: { in: [...profilId] } } })
    const diriProfil = sebagaiProfil(diri)
    const rumah = keluarga.find((item) => item.id === diri.keluargaId) ?? keluarga.find((item) => item.kepalaId === id)
    if (!diriProfil.kelompok && rumah) diriProfil.kelompok = rumah.wilayah
    return {
      diri: diriProfil,
      keluarga: keluarga.map((item): Keluarga => ({ id: item.id, kepalaId: item.kepalaId })),
      baris: baris.map(sebagaiBaris),
      profil: profil.map(sebagaiProfil),
    }
  }
}
