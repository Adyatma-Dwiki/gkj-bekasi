-- AlterTable
ALTER TABLE "Anggota" ADD COLUMN     "email" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "keluargaId" TEXT,
ADD COLUMN     "klasifikasi" TEXT NOT NULL DEFAULT 'warga',
ADD COLUMN     "kota" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "nomorLama" INTEGER,
ADD COLUMN     "peranKeluarga" TEXT,
ADD COLUMN     "provinsi" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "tanggalMasuk" TEXT;

-- AlterTable
ALTER TABLE "Keluarga" ADD COLUMN     "alamat" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "kodePos" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "kota" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "nama" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "nomorLama" INTEGER,
ADD COLUMN     "provinsi" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'aktif',
ADD COLUMN     "tanggalNikah" TEXT,
ADD COLUMN     "telepon" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "wilayah" TEXT NOT NULL DEFAULT '';

-- CreateIndex
CREATE UNIQUE INDEX "Anggota_nomorLama_key" ON "Anggota"("nomorLama");

-- CreateIndex
CREATE UNIQUE INDEX "Keluarga_nomorLama_key" ON "Keluarga"("nomorLama");

-- AddForeignKey
ALTER TABLE "Anggota" ADD CONSTRAINT "Anggota_keluargaId_fkey" FOREIGN KEY ("keluargaId") REFERENCES "Keluarga"("id") ON DELETE SET NULL ON UPDATE CASCADE;
