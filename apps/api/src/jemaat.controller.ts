import { Body, Controller, Get, HttpException, Inject, Param, Patch, Post, Put, Req } from '@nestjs/common'
import { normalisasiTanggalLahir } from '@gkj/shared'
import type { Request } from 'express'
import { z } from 'zod'
import { bersihkanGagal, catatGagal, terlaluSering } from './batas'
import { JemaatService } from './jemaat.service'
import { PrismaService } from './prisma.service'
import { hashSandiTanggal } from './sandi'
import { wajibJemaat, wajibStaf } from './sesi'

function tanpaSandi<T extends { kataSandiHash: string; tanggalLahir: string }>(baris: T) {
  const { kataSandiHash: _kataSandiHash, tanggalLahir: _tanggalLahir, ...aman } = baris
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
      throw new HttpException({ pesan: 'Nomor anggota atau tanggal lahir tidak sesuai.' }, 401)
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
      orderBy: { nomorAnggota: 'asc' },
      include: {
        keluargaDikepalai: { include: { anggota: true } },
        hubungan: true,
      },
    })
    return anggota.map(tanpaSandi)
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
    return tanpaSandi(dibuat)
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
    return tanpaSandi(diubah)
  }
}
