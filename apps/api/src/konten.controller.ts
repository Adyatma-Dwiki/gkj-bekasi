import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  Inject,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Req,
} from '@nestjs/common'
import {
  gabungJadwal,
  normalisasiTanggalProfil,
  tanggalWib,
  type Agenda,
  type BahasaIbadah,
  type Pembatalan,
  type Rutin,
  type StatusTerbit,
} from '@gkj/shared'
import type { Request } from 'express'
import { z } from 'zod'
import { PrismaService } from './prisma.service'
import { wajibStaf } from './sesi'

const statusTerbit = z.enum(['draf', 'terbit'])
const bahasa = z.enum(['indonesia', 'jawa', 'campuran'])

const renunganSchema = z.object({
  tanggal: z.string(),
  judul: z.string().min(1),
  referensiAyat: z.string().min(1),
  teksAyat: z.string().optional(),
  isi: z.string().min(1),
  penulis: z.string().min(1),
  status: statusTerbit,
})

const rutinSchema = z.object({
  nama: z.string().min(1),
  hari: z.number().int().min(0).max(6),
  jamMulai: z.string().regex(/^\d{2}:\d{2}$/),
  jamSelesai: z.string().regex(/^\d{2}:\d{2}$/).nullable().optional(),
  tempat: z.string().min(1),
  bahasaIbadah: bahasa.nullable().optional(),
  catatan: z.string().nullable().optional(),
  aktif: z.boolean().optional(),
})

const agendaSchema = z.object({
  tanggal: z.string(),
  nama: z.string().min(1),
  jamMulai: z.string().regex(/^\d{2}:\d{2}$/),
  jamSelesai: z.string().regex(/^\d{2}:\d{2}$/).nullable().optional(),
  tempat: z.string().min(1),
  catatan: z.string().nullable().optional(),
  status: statusTerbit,
})

const batalSchema = z.object({
  tanggal: z.string(),
  rutinId: z.string().nullable().optional(),
  agendaId: z.string().nullable().optional(),
  alasan: z.string().min(1),
})

const halamanSchema = z.object({
  judul: z.string().min(1),
  isi: z.string().min(1),
})

export function tanggalWajib(nilai: string): string {
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(nilai) ? normalisasiTanggalProfil(nilai) : null
  if (!iso) throw new HttpException({ pesan: 'Tanggal tidak berlaku.' }, 400)
  return iso
}

function keRutin(baris: {
  id: string
  nama: string
  hari: number
  jamMulai: string
  jamSelesai: string | null
  tempat: string
  bahasaIbadah: string | null
  catatan: string | null
  aktif: boolean
}): Rutin {
  return { ...baris, bahasaIbadah: (baris.bahasaIbadah as BahasaIbadah | null) ?? null }
}

function keAgenda(baris: {
  id: string
  tanggal: string
  nama: string
  jamMulai: string
  jamSelesai: string | null
  tempat: string
  catatan: string | null
  status: string
}): Agenda {
  return { ...baris, status: baris.status as StatusTerbit }
}

@Controller('renungan')
export class RenunganController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  @Get('hari-ini')
  async hariIni() {
    const tanggal = tanggalWib()
    const renungan = await this.prisma.renungan.findFirst({
      where: { tanggal, status: 'terbit' },
    })
    if (renungan) return { tanggal, zona: 'Asia/Jakarta', renungan, terakhir: null }
    const terakhir = await this.prisma.renungan.findFirst({
      where: { status: 'terbit', tanggal: { lt: tanggal } },
      orderBy: { tanggal: 'desc' },
    })
    return { tanggal, zona: 'Asia/Jakarta', renungan: null, terakhir }
  }

  @Get('kelola')
  kelola(@Req() req: Request) {
    wajibStaf(req)
    return this.prisma.renungan.findMany({ orderBy: { tanggal: 'desc' } })
  }

  @Get()
  daftar(@Query('bulan') bulan?: string) {
    if (!bulan || !/^\d{4}-\d{2}$/.test(bulan)) {
      throw new HttpException({ pesan: 'Parameter bulan memakai bentuk YYYY-MM.' }, 400)
    }
    return this.prisma.renungan.findMany({
      where: { status: 'terbit', tanggal: { startsWith: bulan } },
      orderBy: { tanggal: 'desc' },
    })
  }

  @Get(':tanggal')
  async satu(@Param('tanggal') tanggal: string) {
    const iso = tanggalWajib(tanggal)
    const renungan = await this.prisma.renungan.findFirst({
      where: { tanggal: iso, status: 'terbit' },
    })
    if (!renungan) throw new HttpException({ pesan: 'Renungan tidak ditemukan.' }, 404)
    return renungan
  }

  @Post()
  async buat(@Req() req: Request, @Body() mentah: unknown) {
    wajibStaf(req)
    const data = this.baca(mentah)
    try {
      return await this.prisma.renungan.create({ data })
    } catch {
      throw new HttpException({ pesan: 'Tanggal itu sudah memiliki renungan.' }, 409)
    }
  }

  @Patch(':id')
  async ubah(@Req() req: Request, @Param('id') id: string, @Body() mentah: unknown) {
    wajibStaf(req)
    const data = this.baca(mentah)
    try {
      return await this.prisma.renungan.update({ where: { id }, data })
    } catch {
      throw new HttpException({ pesan: 'Renungan tidak ditemukan atau tanggalnya bentrok.' }, 400)
    }
  }

  @Delete(':id')
  async hapus(@Req() req: Request, @Param('id') id: string) {
    wajibStaf(req)
    await this.prisma.renungan.delete({ where: { id } }).catch(() => {
      throw new HttpException({ pesan: 'Renungan tidak ditemukan.' }, 404)
    })
    return { pesan: 'Renungan dihapus.' }
  }

  private baca(mentah: unknown) {
    const hasil = renunganSchema.safeParse(mentah)
    if (!hasil.success) throw new HttpException({ pesan: 'Isian renungan belum lengkap.' }, 400)
    return {
      ...hasil.data,
      tanggal: tanggalWajib(hasil.data.tanggal),
      teksAyat: hasil.data.teksAyat ?? '',
    }
  }
}

@Controller('jadwal')
export class JadwalController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  @Get('hari-ini')
  async hariIni() {
    const tanggal = tanggalWib()
    return this.satuHari(tanggal)
  }

  @Get('rutin')
  async rutinPublik() {
    const rutin = await this.prisma.jadwalRutin.findMany({
      where: { aktif: true },
      orderBy: [{ hari: 'asc' }, { jamMulai: 'asc' }],
    })
    return rutin.map(keRutin)
  }

  @Get('kelola')
  async kelola(@Req() req: Request) {
    wajibStaf(req)
    const [rutin, agenda, pembatalan] = await Promise.all([
      this.prisma.jadwalRutin.findMany({ orderBy: [{ hari: 'asc' }, { jamMulai: 'asc' }] }),
      this.prisma.agenda.findMany({ orderBy: [{ tanggal: 'desc' }, { jamMulai: 'asc' }] }),
      this.prisma.pembatalan.findMany({ orderBy: { tanggal: 'desc' } }),
    ])
    return { rutin, agenda, pembatalan }
  }

  @Get()
  async rentang(@Query('dari') dari?: string, @Query('sampai') sampai?: string) {
    const awal = tanggalWajib(dari ?? '')
    const akhir = tanggalWajib(sampai ?? '')
    if (awal > akhir) throw new HttpException({ pesan: 'Rentang tanggal terbalik.' }, 400)
    const hari: string[] = []
    const kursor = new Date(`${awal}T12:00:00Z`)
    const batas = new Date(`${akhir}T12:00:00Z`)
    while (kursor <= batas && hari.length < 62) {
      hari.push(kursor.toISOString().slice(0, 10))
      kursor.setUTCDate(kursor.getUTCDate() + 1)
    }
    const [rutin, agenda, pembatalan] = await this.bahan(awal, akhir)
    return {
      dari: awal,
      sampai: hari.at(-1),
      rutin: rutin.filter((item) => item.aktif).map(keRutin),
      hari: hari.map((tanggal) =>
        gabungJadwal({
          tanggal,
          rutin: rutin.map(keRutin),
          agenda: agenda.map(keAgenda),
          pembatalan: pembatalan.map(keBatal),
        }),
      ),
    }
  }

  @Post('rutin')
  buatRutin(@Req() req: Request, @Body() mentah: unknown) {
    wajibStaf(req)
    return this.prisma.jadwalRutin.create({ data: this.bacaRutin(mentah) })
  }

  @Patch('rutin/:id')
  ubahRutin(@Req() req: Request, @Param('id') id: string, @Body() mentah: unknown) {
    wajibStaf(req)
    return this.prisma.jadwalRutin.update({ where: { id }, data: this.bacaRutin(mentah) }).catch(() => {
      throw new HttpException({ pesan: 'Jadwal rutin tidak ditemukan.' }, 404)
    })
  }

  @Delete('rutin/:id')
  async hapusRutin(@Req() req: Request, @Param('id') id: string) {
    wajibStaf(req)
    await this.prisma.jadwalRutin.delete({ where: { id } }).catch(() => {
      throw new HttpException({ pesan: 'Jadwal rutin tidak ditemukan.' }, 404)
    })
    return { pesan: 'Jadwal rutin dihapus.' }
  }

  @Post('agenda')
  buatAgenda(@Req() req: Request, @Body() mentah: unknown) {
    wajibStaf(req)
    return this.prisma.agenda.create({ data: this.bacaAgenda(mentah) })
  }

  @Patch('agenda/:id')
  ubahAgenda(@Req() req: Request, @Param('id') id: string, @Body() mentah: unknown) {
    wajibStaf(req)
    return this.prisma.agenda.update({ where: { id }, data: this.bacaAgenda(mentah) }).catch(() => {
      throw new HttpException({ pesan: 'Agenda tidak ditemukan.' }, 404)
    })
  }

  @Delete('agenda/:id')
  async hapusAgenda(@Req() req: Request, @Param('id') id: string) {
    wajibStaf(req)
    await this.prisma.agenda.delete({ where: { id } }).catch(() => {
      throw new HttpException({ pesan: 'Agenda tidak ditemukan.' }, 404)
    })
    return { pesan: 'Agenda dihapus.' }
  }

  @Post('pembatalan')
  async buatBatal(@Req() req: Request, @Body() mentah: unknown) {
    wajibStaf(req)
    const hasil = batalSchema.safeParse(mentah)
    if (!hasil.success) throw new HttpException({ pesan: 'Isian pembatalan belum lengkap.' }, 400)
    const rutinId = hasil.data.rutinId || null
    const agendaId = hasil.data.agendaId || null
    if (Boolean(rutinId) === Boolean(agendaId)) {
      throw new HttpException({ pesan: 'Pilih satu kegiatan yang dibatalkan.' }, 400)
    }
    return this.prisma.pembatalan.create({
      data: {
        tanggal: tanggalWajib(hasil.data.tanggal),
        rutinId,
        agendaId,
        alasan: hasil.data.alasan.trim(),
      },
    })
  }

  @Delete('pembatalan/:id')
  async hapusBatal(@Req() req: Request, @Param('id') id: string) {
    wajibStaf(req)
    await this.prisma.pembatalan.delete({ where: { id } }).catch(() => {
      throw new HttpException({ pesan: 'Pembatalan tidak ditemukan.' }, 404)
    })
    return { pesan: 'Pembatalan dihapus.' }
  }

  private async satuHari(tanggal: string) {
    const [rutin, agenda, pembatalan] = await this.bahan(tanggal, tanggal)
    return gabungJadwal({
      tanggal,
      rutin: rutin.map(keRutin),
      agenda: agenda.map(keAgenda),
      pembatalan: pembatalan.map(keBatal),
    })
  }

  private bahan(dari: string, sampai: string) {
    return Promise.all([
      this.prisma.jadwalRutin.findMany(),
      this.prisma.agenda.findMany({ where: { tanggal: { gte: dari, lte: sampai } } }),
      this.prisma.pembatalan.findMany({ where: { tanggal: { gte: dari, lte: sampai } } }),
    ])
  }

  private bacaRutin(mentah: unknown) {
    const hasil = rutinSchema.safeParse(mentah)
    if (!hasil.success) throw new HttpException({ pesan: 'Isian jadwal rutin belum lengkap.' }, 400)
    return {
      nama: hasil.data.nama.trim(),
      hari: hasil.data.hari,
      jamMulai: hasil.data.jamMulai,
      jamSelesai: hasil.data.jamSelesai ?? null,
      tempat: hasil.data.tempat.trim(),
      bahasaIbadah: hasil.data.bahasaIbadah ?? null,
      catatan: hasil.data.catatan ?? null,
      aktif: hasil.data.aktif ?? true,
    }
  }

  private bacaAgenda(mentah: unknown) {
    const hasil = agendaSchema.safeParse(mentah)
    if (!hasil.success) throw new HttpException({ pesan: 'Isian agenda belum lengkap.' }, 400)
    return {
      tanggal: tanggalWajib(hasil.data.tanggal),
      nama: hasil.data.nama.trim(),
      jamMulai: hasil.data.jamMulai,
      jamSelesai: hasil.data.jamSelesai ?? null,
      tempat: hasil.data.tempat.trim(),
      catatan: hasil.data.catatan ?? null,
      status: hasil.data.status,
    }
  }
}

function keBatal(baris: {
  tanggal: string
  rutinId: string | null
  agendaId: string | null
  alasan: string
}): Pembatalan {
  return baris
}

@Controller('halaman')
export class HalamanController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  @Get(':slug')
  async baca(@Param('slug') slug: string) {
    const halaman = await this.prisma.halaman.findUnique({ where: { slug } })
    if (!halaman) throw new HttpException({ pesan: 'Halaman tidak ditemukan.' }, 404)
    return halaman
  }

  @Put(':slug')
  async simpan(@Req() req: Request, @Param('slug') slug: string, @Body() mentah: unknown) {
    wajibStaf(req)
    const hasil = halamanSchema.safeParse(mentah)
    if (!hasil.success) throw new HttpException({ pesan: 'Isian halaman belum lengkap.' }, 400)
    return this.prisma.halaman.upsert({
      where: { slug },
      create: { slug, judul: hasil.data.judul.trim(), isi: hasil.data.isi.trim() },
      update: { judul: hasil.data.judul.trim(), isi: hasil.data.isi.trim() },
    })
  }
}
