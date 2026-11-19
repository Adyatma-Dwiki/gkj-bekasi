import { Module } from '@nestjs/common'
import { AuthController, PenggunaController } from './auth.controller'
import { HalamanController, JadwalController, RenunganController } from './konten.controller'
import { JemaatController } from './jemaat.controller'
import { JemaatService } from './jemaat.service'
import { PrismaService } from './prisma.service'
import { WartaController } from './warta.controller'

@Module({
  controllers: [
    AuthController,
    PenggunaController,
    RenunganController,
    JadwalController,
    HalamanController,
    JemaatController,
    WartaController,
  ],
  providers: [PrismaService, JemaatService],
})
export class AppModule {}
