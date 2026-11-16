import { Body, Controller, Get, HttpException, Inject, Post, Req } from '@nestjs/common'
import type { Request } from 'express'
import { z } from 'zod'
import { bersihkanGagal, catatGagal, terlaluSering } from './batas'
import { PrismaService } from './prisma.service'
import { cocokSandi, hashSandi } from './sandi'
import { buatToken, wajibStaf } from './sesi'

const masukSchema = z.object({
  email: z.string().email(),
  kataSandi: z.string().min(1),
})

const penggunaSchema = z.object({
  nama: z.string().min(1),
  email: z.string().email(),
  kataSandi: z.string().min(8),
  peran: z.enum(['admin', 'editor']),
})

@Controller('auth')
export class AuthController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  @Post('masuk')
  async masuk(@Req() req: Request, @Body() mentah: unknown) {
    const kunci = `staf:${req.ip ?? 'lokal'}`
    if (terlaluSering(kunci)) {
      throw new HttpException({ pesan: 'Terlalu banyak percobaan. Coba lagi nanti.' }, 429)
    }
    const hasil = masukSchema.safeParse(mentah)
    if (!hasil.success) {
      catatGagal(kunci)
      throw new HttpException({ pesan: 'Email atau kata sandi tidak sesuai.' }, 401)
    }
    const pengguna = await this.prisma.pengguna.findUnique({
      where: { email: hasil.data.email.trim().toLowerCase() },
    })
    if (!pengguna || !cocokSandi(hasil.data.kataSandi, pengguna.kataSandiHash)) {
      catatGagal(kunci)
      throw new HttpException({ pesan: 'Email atau kata sandi tidak sesuai.' }, 401)
    }
    if (pengguna.peran !== 'admin' && pengguna.peran !== 'editor') {
      throw new HttpException({ pesan: 'Email atau kata sandi tidak sesuai.' }, 401)
    }
    bersihkanGagal(kunci)
    return {
      token: buatToken({ sub: pengguna.id, jenis: 'staf', peran: pengguna.peran }),
    }
  }

  @Get('saya')
  saya(@Req() req: Request) {
    const sesi = wajibStaf(req)
    return this.prisma.pengguna.findUnique({
      where: { id: sesi.id },
      select: { id: true, nama: true, email: true, peran: true },
    })
  }
}

@Controller('pengguna')
export class PenggunaController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  @Get()
  async daftar(@Req() req: Request) {
    wajibStaf(req, true)
    return this.prisma.pengguna.findMany({
      select: { id: true, nama: true, email: true, peran: true },
      orderBy: { nama: 'asc' },
    })
  }

  @Post()
  async buat(@Req() req: Request, @Body() mentah: unknown) {
    wajibStaf(req, true)
    const hasil = penggunaSchema.safeParse(mentah)
    if (!hasil.success) throw new HttpException({ pesan: 'Isian pengguna belum lengkap.' }, 400)
    const email = hasil.data.email.trim().toLowerCase()
    const sudah = await this.prisma.pengguna.findUnique({ where: { email } })
    if (sudah) throw new HttpException({ pesan: 'Email itu sudah dipakai.' }, 409)
    const pengguna = await this.prisma.pengguna.create({
      data: {
        nama: hasil.data.nama.trim(),
        email,
        peran: hasil.data.peran,
        kataSandiHash: hashSandi(hasil.data.kataSandi),
      },
      select: { id: true, nama: true, email: true, peran: true },
    })
    return pengguna
  }
}
