import { Body, Controller, Get, HttpException, Inject, Param, Patch, Post, Put, Req } from '@nestjs/common'
import { normalisasiTanggalLahir } from '@gkj/shared'
import type { Request } from 'express'
import { z } from 'zod'
import { bersihkanGagal, catatGagal, terlaluSering } from './batas'
import { JemaatService } from './jemaat.service'
import { PrismaService } from './prisma.service'
import { hashSandiTanggal } from './sandi'
import { wajibJemaat, wajibStaf } from './sesi'

/** Staf boleh melihat tanggal lahir; hash sandi tidak ikut keluar. */
function tanpaHash<T extends { kataSandiHash: string }>(baris: T) {
  const { kataSandiHash: _kataSandiHash, ...aman } = baris
  return aman
}

const masukSchema = z.object({
  nomorAnggota: z.string().min(1),
  tanggalLahir: z.string().min(1),
})

const buatSchema = z.object({
  nomorAnggota: z.string().min(1),
  tanggalLahir: z.string().min(1),
})

@Controller('jemaat')
export class JemaatController {
  constructor(
    @Inject(JemaatService) private readonly jemaat: JemaatService,
    @Inject(PrismaService) private readonly prisma: PrismaService,
  ) {}

  @Post('masuk')
  async masuk(@Req() req: Request, @Body() mentah: unknown) {
    const kunci = `jemaat:${req.ip ?? 'lokal'}`
    if (terlaluSering(kunci)) {
      throw new HttpException({ pesan: 'Terlalu banyak percobaan. Coba lagi nanti.' }, 429)
    }
    const hasil = masukSchema.safeParse(mentah)
    if (!hasil.success) {
      catatGagal(kunci)
      throw new HttpException({ pesan: 'Nomor anggota atau kata sandi tidak sesuai.' }, 401)
    }
    try {
      const token = await this.jemaat.masuk(hasil.data.nomorAnggota, hasil.data.tanggalLahir)
      bersihkanGagal(kunci)
      return token
    } catch (galat) {
      if (galat instanceof HttpException && galat.getStatus() === 401) catatGagal(kunci)
      throw galat
    }
  }

  @Get('saya')
  saya(@Req() req: Request) {
    return this.jemaat.saya(wajibJemaat(req).id)
  }

  @Put('saya')
  simpan(@Req() req: Request, @Body() mentah: unknown) {
    return this.jemaat.simpan(wajibJemaat(req).id, mentah)
  }

  @Post('hubungan/:id/setujui')
  setujui(@Req() req: Request, @Param('id') id: string) {
    return this.jemaat.setujui(wajibJemaat(req).id, id)
  }

  @Post('hubungan/:id/tolak')
  tolak(@Req() req: Request, @Param('id') id: string) {
    return this.jemaat.tolak(wajibJemaat(req).id, id)
  }

  @Get()
  async daftar(@Req() req: Request) {
    wajibStaf(req, true)
    const anggota = await this.prisma.anggota.findMany({
      orderBy: [{ kelompok: 'asc' }, { nomorAnggota: 'asc' }],
      select: {
        id: true,
        nomorAnggota: true,
        namaLengkap: true,
        namaPanggilan: true,
        tanggalLahir: true,
        kelompok: true,
        klasifikasi: true,
        kepalaKeluarga: true,
        statusPernikahan: true,
        peranKeluarga: true,
        statusDalamKeluarga: true,
        rumah: { select: { wilayah: true } },
        keluargaDikepalai: { select: { wilayah: true } },
      },
    })
    return anggota.map((baris) => ({
      id: baris.id,
      nomorAnggota: baris.nomorAnggota,
      namaLengkap: baris.namaLengkap,
      namaPanggilan: baris.namaPanggilan,
      tanggalLahir: baris.tanggalLahir,
      klasifikasi: baris.klasifikasi,
      kepalaKeluarga: baris.kepalaKeluarga,
      statusPernikahan: baris.statusPernikahan,
      peranKeluarga: baris.peranKeluarga,
      statusDalamKeluarga: baris.statusDalamKeluarga,
      kelompok: baris.kelompok || baris.rumah?.wilayah || baris.keluargaDikepalai?.wilayah || '',
    }))
  }

  @Get(':id')
  async detail(@Req() req: Request, @Param('id') id: string) {
    wajibStaf(req, true)
    if (id === 'saya' || id === 'masuk') throw new HttpException({ pesan: 'Jalur tidak ditemukan.' }, 404)
    const baris = await this.prisma.anggota.findUnique({
      where: { id },
      include: {
        keluargaDikepalai: { include: { anggota: { orderBy: { urutan: 'asc' } } } },
        rumah: {
          include: {
            kepala: true,
            anggota: { orderBy: { urutan: 'asc' } },
          },
        },
      },
    })
    if (!baris) throw new HttpException({ pesan: 'Anggota tidak ditemukan.' }, 404)
    const { kataSandiHash: _hash, rumah, keluargaDikepalai, ...inti } = baris
    const rumahAman = rumah
      ? {
          id: rumah.id,
          nama: rumah.nama,
          wilayah: rumah.wilayah,
          tanggalNikah: rumah.tanggalNikah,
          kepala: tanpaHash(rumah.kepala),
          anggota: rumah.anggota,
        }
      : null
    const dikepalai = keluargaDikepalai
      ? {
          id: keluargaDikepalai.id,
          nama: keluargaDikepalai.nama,
          wilayah: keluargaDikepalai.wilayah,
          tanggalNikah: keluargaDikepalai.tanggalNikah,
          anggota: keluargaDikepalai.anggota,
        }
      : null
    return {
      ...inti,
      kelompok: inti.kelompok || rumahAman?.wilayah || dikepalai?.wilayah || '',
      rumah: rumahAman,
      keluargaDikepalai: dikepalai,
    }
  }

  @Post()
  async buat(@Req() req: Request, @Body() mentah: unknown) {
    wajibStaf(req, true)
    const hasil = buatSchema.safeParse(mentah)
    if (!hasil.success) throw new HttpException({ pesan: 'Nomor anggota dan tanggal lahir wajib diisi.' }, 400)
    const tanggalLahir = normalisasiTanggalLahir(hasil.data.tanggalLahir)
    if (!tanggalLahir) throw new HttpException({ pesan: 'Tanggal lahir tidak berlaku.' }, 400)
    const nomorAnggota = hasil.data.nomorAnggota.trim()
    const sudah = await this.prisma.anggota.findUnique({ where: { nomorAnggota } })
    if (sudah) throw new HttpException({ pesan: 'Nomor anggota itu sudah tercatat.' }, 409)
    const hashTanggal = hashSandiTanggal(tanggalLahir)
    if (!hashTanggal) throw new HttpException({ pesan: 'Tanggal lahir tidak berlaku.' }, 400)
    const dibuat = await this.prisma.anggota.create({
      data: { nomorAnggota, tanggalLahir, kataSandiHash: hashTanggal },
    })
    return tanpaHash(dibuat)
  }

  @Patch(':id')
  async ubah(@Req() req: Request, @Param('id') id: string, @Body() mentah: unknown) {
    wajibStaf(req, true)
    if (id === 'saya') throw new HttpException({ pesan: 'Jalur tidak ditemukan.' }, 404)
    const hasil = buatSchema.partial().safeParse(mentah)
    if (!hasil.success) throw new HttpException({ pesan: 'Isian tidak berlaku.' }, 400)
    const data: { nomorAnggota?: string; tanggalLahir?: string; kataSandiHash?: string } = {}
    if (hasil.data.nomorAnggota) data.nomorAnggota = hasil.data.nomorAnggota.trim()
    if (hasil.data.tanggalLahir) {
      const tanggal = normalisasiTanggalLahir(hasil.data.tanggalLahir)
      if (!tanggal) throw new HttpException({ pesan: 'Tanggal lahir tidak berlaku.' }, 400)
      data.tanggalLahir = tanggal
      const hashTanggal = hashSandiTanggal(tanggal)
      if (!hashTanggal) throw new HttpException({ pesan: 'Tanggal lahir tidak berlaku.' }, 400)
      data.kataSandiHash = hashTanggal
    }
    const diubah = await this.prisma.anggota.update({ where: { id }, data }).catch(() => {
      throw new HttpException({ pesan: 'Anggota tidak ditemukan.' }, 404)
    })
    return tanpaHash(diubah)
  }
}
