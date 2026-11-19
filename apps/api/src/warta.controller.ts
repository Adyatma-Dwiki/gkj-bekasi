import {
  Controller,
  Delete,
  Get,
  HttpException,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  StreamableFile,
} from '@nestjs/common'
import { tanggalWib } from '@gkj/shared'
import type { Request, Response } from 'express'
import multer, { type Berkas } from 'multer'
import { z } from 'zod'
import { tanggalWajib } from './konten.controller'
import { PrismaService } from './prisma.service'
import { sesiStaf, wajibStaf } from './sesi'

const BATAS_BERKAS = 10 * 1024 * 1024

const unggah = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: BATAS_BERKAS, files: 1, fields: 10, fieldSize: 20_000 },
}).single('berkas')

const wartaSchema = z.object({
  tanggal: z.string(),
  tema: z.string().trim().min(1).max(200),
  bacaan: z.string().trim().max(300).optional(),
  pokok: z.string().trim().max(4000).optional(),
  status: z.enum(['draf', 'terbit']),
})

const ringkas = {
  tanggal: true,
  tema: true,
  bacaan: true,
  pokok: true,
  ukuran: true,
} as const

const kelola = { id: true, status: true, diubahPada: true, ...ringkas } as const

function terimaBerkas(req: Request, res: Response): Promise<Berkas | null> {
  return new Promise((selesai, gagal) => {
    unggah(req, res, (galat) => {
      if (galat instanceof multer.MulterError) {
        const pesan =
          galat.code === 'LIMIT_FILE_SIZE'
            ? 'Ukuran PDF melebihi 10 MB. Kecilkan dulu berkasnya.'
            : 'Kirim satu berkas PDF di kolom "berkas".'
        gagal(new HttpException({ pesan }, galat.code === 'LIMIT_FILE_SIZE' ? 413 : 400))
        return
      }
      if (galat) {
        gagal(new HttpException({ pesan: 'Unggahan tidak terbaca. Coba lagi.' }, 400))
        return
      }
      const berkas = (req as Request & { file?: Berkas }).file ?? null
      if (berkas && !pdfSah(berkas)) {
        gagal(new HttpException({ pesan: 'Berkas harus PDF.' }, 415))
        return
      }
      selesai(berkas)
    })
  })
}

function pdfSah(berkas: Berkas) {
  return (
    berkas.mimetype === 'application/pdf' &&
    berkas.size > 0 &&
    berkas.buffer.subarray(0, 5).toString('latin1') === '%PDF-'
  )
}

function bacaIsian(mentah: unknown) {
  const hasil = wartaSchema.safeParse(mentah)
  if (!hasil.success) throw new HttpException({ pesan: 'Tanggal, tema, dan status warta wajib diisi.' }, 400)
  return {
    tanggal: tanggalWajib(hasil.data.tanggal),
    tema: hasil.data.tema,
    bacaan: hasil.data.bacaan ?? '',
    pokok: hasil.data.pokok ?? '',
    status: hasil.data.status,
  }
}

@Controller('warta')
export class WartaController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  @Get()
  async daftar(@Query('tahun') tahun?: string) {
    const semua = await this.prisma.warta.findMany({
      where: { status: 'terbit' },
      select: { tanggal: true },
      orderBy: { tanggal: 'desc' },
    })
    const tahunAda = [...new Set(semua.map((baris) => Number(baris.tanggal.slice(0, 4))))]
    const pilih = tahun && /^\d{4}$/.test(tahun) ? Number(tahun) : tahunAda[0] ?? Number(tanggalWib().slice(0, 4))
    const [terbaru, daftar] = await Promise.all([
      this.prisma.warta.findFirst({ where: { status: 'terbit' }, select: ringkas, orderBy: { tanggal: 'desc' } }),
      this.prisma.warta.findMany({
        where: { status: 'terbit', tanggal: { startsWith: `${pilih}-` } },
        select: ringkas,
        orderBy: { tanggal: 'desc' },
      }),
    ])
    return { tahun: pilih, tahunAda, terbaru, daftar }
  }

  @Get('kelola')
  kelola(@Req() req: Request) {
    wajibStaf(req)
    return this.prisma.warta.findMany({ select: kelola, orderBy: { tanggal: 'desc' } })
  }

  @Get(':tanggal')
  async satu(@Param('tanggal') tanggal: string) {
    const iso = tanggalWajib(tanggal)
    const warta = await this.prisma.warta.findFirst({ where: { tanggal: iso, status: 'terbit' }, select: ringkas })
    if (!warta) throw new HttpException({ pesan: 'Warta tidak ditemukan.' }, 404)
    const [sebelumnya, berikutnya] = await Promise.all([
      this.prisma.warta.findFirst({
        where: { status: 'terbit', tanggal: { lt: iso } },
        select: { tanggal: true },
        orderBy: { tanggal: 'desc' },
      }),
      this.prisma.warta.findFirst({
        where: { status: 'terbit', tanggal: { gt: iso } },
        select: { tanggal: true },
        orderBy: { tanggal: 'asc' },
      }),
    ])
    return { ...warta, sebelumnya: sebelumnya?.tanggal ?? null, berikutnya: berikutnya?.tanggal ?? null }
  }

  @Get(':tanggal/berkas')
  async berkas(@Req() req: Request, @Param('tanggal') tanggal: string) {
    const iso = tanggalWajib(tanggal)
    const staf = sesiStaf(req)
    const warta = await this.prisma.warta.findFirst({
      where: staf ? { tanggal: iso } : { tanggal: iso, status: 'terbit' },
      select: { berkas: true },
    })
    if (!warta?.berkas) throw new HttpException({ pesan: 'PDF warta tidak ditemukan.' }, 404)
    return new StreamableFile(Buffer.from(warta.berkas), {
      type: 'application/pdf',
      disposition: `inline; filename="warta-gkj-bekasi-${iso}.pdf"`,
      length: warta.berkas.length,
    })
  }

  @Post()
  async buat(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    wajibStaf(req)
    const berkas = await terimaBerkas(req, res)
    const data = bacaIsian(req.body)
    if (data.status === 'terbit' && !berkas) {
      throw new HttpException({ pesan: 'Unggah PDF warta sebelum menerbitkan.' }, 400)
    }
    try {
      return await this.prisma.warta.create({
        data: { ...data, ...(berkas ? { berkas: berkas.buffer, ukuran: berkas.size } : {}) },
        select: kelola,
      })
    } catch {
      throw new HttpException({ pesan: 'Minggu itu sudah punya warta. Sunting yang ada.' }, 409)
    }
  }

  @Patch(':id')
  async ubah(@Req() req: Request, @Res({ passthrough: true }) res: Response, @Param('id') id: string) {
    wajibStaf(req)
    const berkas = await terimaBerkas(req, res)
    const data = bacaIsian(req.body)
    const lama = await this.prisma.warta.findUnique({ where: { id }, select: { ukuran: true } })
    if (!lama) throw new HttpException({ pesan: 'Warta tidak ditemukan.' }, 404)
    if (data.status === 'terbit' && !berkas && lama.ukuran === 0) {
      throw new HttpException({ pesan: 'Unggah PDF warta sebelum menerbitkan.' }, 400)
    }
    try {
      return await this.prisma.warta.update({
        where: { id },
        data: { ...data, ...(berkas ? { berkas: berkas.buffer, ukuran: berkas.size } : {}) },
        select: kelola,
      })
    } catch {
      throw new HttpException({ pesan: 'Minggu itu sudah punya warta lain.' }, 409)
    }
  }

  @Delete(':id')
  async hapus(@Req() req: Request, @Param('id') id: string) {
    wajibStaf(req)
    await this.prisma.warta.delete({ where: { id } }).catch(() => {
      throw new HttpException({ pesan: 'Warta tidak ditemukan.' }, 404)
    })
    return { pesan: 'Warta dihapus.' }
  }
}
