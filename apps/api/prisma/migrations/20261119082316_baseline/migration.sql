-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "Pengguna" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "kataSandiHash" TEXT NOT NULL,
    "peran" TEXT NOT NULL,
    "dibuatPada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Pengguna_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Halaman" (
    "slug" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "isi" TEXT NOT NULL,
    "diubahPada" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Halaman_pkey" PRIMARY KEY ("slug")
);

-- CreateTable
CREATE TABLE "Renungan" (
    "id" TEXT NOT NULL,
    "tanggal" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "referensiAyat" TEXT NOT NULL,
    "teksAyat" TEXT NOT NULL DEFAULT '',
    "isi" TEXT NOT NULL,
    "penulis" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "dibuatPada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "diubahPada" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Renungan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Warta" (
    "id" TEXT NOT NULL,
    "tanggal" TEXT NOT NULL,
    "tema" TEXT NOT NULL,
    "bacaan" TEXT NOT NULL DEFAULT '',
    "pokok" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL,
    "berkas" BYTEA,
    "ukuran" INTEGER NOT NULL DEFAULT 0,
    "dibuatPada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "diubahPada" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Warta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JadwalRutin" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "hari" INTEGER NOT NULL,
    "jamMulai" TEXT NOT NULL,
    "jamSelesai" TEXT,
    "tempat" TEXT NOT NULL,
    "bahasaIbadah" TEXT,
    "catatan" TEXT,
    "aktif" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "JadwalRutin_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Agenda" (
    "id" TEXT NOT NULL,
    "tanggal" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "jamMulai" TEXT NOT NULL,
    "jamSelesai" TEXT,
    "tempat" TEXT NOT NULL,
    "catatan" TEXT,
    "status" TEXT NOT NULL,

    CONSTRAINT "Agenda_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pembatalan" (
    "id" TEXT NOT NULL,
    "tanggal" TEXT NOT NULL,
    "rutinId" TEXT,
    "agendaId" TEXT,
    "alasan" TEXT NOT NULL,

    CONSTRAINT "Pembatalan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Anggota" (
    "id" TEXT NOT NULL,
    "nomorAnggota" TEXT NOT NULL,
    "tanggalLahir" TEXT NOT NULL,
    "kataSandiHash" TEXT NOT NULL DEFAULT '',
    "kepalaKeluarga" TEXT,
    "namaLengkap" TEXT NOT NULL DEFAULT '',
    "jenisKelamin" TEXT,
    "tempatLahir" TEXT NOT NULL DEFAULT '',
    "alamat" TEXT NOT NULL DEFAULT '',
    "noHp" TEXT NOT NULL DEFAULT '',
    "statusDalamKeluarga" TEXT,
    "statusPernikahan" TEXT NOT NULL DEFAULT '',
    "baptisan" BOOLEAN,
    "tanggalBaptis" TEXT,
    "sidi" BOOLEAN,
    "tanggalSidi" TEXT,
    "diubahPada" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Anggota_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Keluarga" (
    "id" TEXT NOT NULL,
    "kepalaId" TEXT NOT NULL,

    CONSTRAINT "Keluarga_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AnggotaKeluarga" (
    "id" TEXT NOT NULL,
    "keluargaId" TEXT NOT NULL,
    "anggotaId" TEXT,
    "nomorDitaut" TEXT,
    "status" TEXT NOT NULL,
    "hubungan" TEXT NOT NULL,
    "namaLengkap" TEXT NOT NULL DEFAULT '',
    "jenisKelamin" TEXT,
    "tempatLahir" TEXT NOT NULL DEFAULT '',
    "tanggalLahir" TEXT,
    "baptisan" BOOLEAN,
    "tanggalBaptis" TEXT,
    "sidi" BOOLEAN,
    "tanggalSidi" TEXT,
    "urutan" INTEGER NOT NULL,

    CONSTRAINT "AnggotaKeluarga_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Pengguna_email_key" ON "Pengguna"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Renungan_tanggal_key" ON "Renungan"("tanggal");

-- CreateIndex
CREATE UNIQUE INDEX "Warta_tanggal_key" ON "Warta"("tanggal");

-- CreateIndex
CREATE UNIQUE INDEX "Anggota_nomorAnggota_key" ON "Anggota"("nomorAnggota");

-- CreateIndex
CREATE UNIQUE INDEX "Keluarga_kepalaId_key" ON "Keluarga"("kepalaId");

-- AddForeignKey
ALTER TABLE "Pembatalan" ADD CONSTRAINT "Pembatalan_rutinId_fkey" FOREIGN KEY ("rutinId") REFERENCES "JadwalRutin"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pembatalan" ADD CONSTRAINT "Pembatalan_agendaId_fkey" FOREIGN KEY ("agendaId") REFERENCES "Agenda"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Keluarga" ADD CONSTRAINT "Keluarga_kepalaId_fkey" FOREIGN KEY ("kepalaId") REFERENCES "Anggota"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnggotaKeluarga" ADD CONSTRAINT "AnggotaKeluarga_keluargaId_fkey" FOREIGN KEY ("keluargaId") REFERENCES "Keluarga"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnggotaKeluarga" ADD CONSTRAINT "AnggotaKeluarga_anggotaId_fkey" FOREIGN KEY ("anggotaId") REFERENCES "Anggota"("id") ON DELETE SET NULL ON UPDATE CASCADE;

