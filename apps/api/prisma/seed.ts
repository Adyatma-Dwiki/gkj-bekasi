import { PrismaClient } from '@prisma/client'
import { sandiDariTanggal, tanggalWib } from '@gkj/shared'
import { cocokSandi, hashSandi, hashSandiTanggal } from '../src/sandi'

const prisma = new PrismaClient()

async function halaman(slug: string, judul: string, isi: string) {
  await prisma.halaman.upsert({
    where: { slug },
    create: { slug, judul, isi },
    update: {},
  })
}

async function main() {
  const sandi = hashSandi('GantiSegera-2026')
  await prisma.pengguna.upsert({
    where: { email: 'admin@gkjbekasi.or.id' },
    create: {
      nama: 'Admin GKJ',
      email: 'admin@gkjbekasi.or.id',
      peran: 'admin',
      kataSandiHash: sandi,
    },
    update: {},
  })
  await prisma.pengguna.upsert({
    where: { email: 'editor@gkjbekasi.or.id' },
    create: {
      nama: 'Editor GKJ',
      email: 'editor@gkjbekasi.or.id',
      peran: 'editor',
      kataSandiHash: hashSandi('GantiSegera-2026'),
    },
    update: {},
  })

  await halaman(
    'sambutan',
    'Selamat datang',
    'GKJ Bekasi adalah Gereja Kristen Jawa di Jakasampurna, Bekasi Barat. Situs ini menampilkan renungan dan jadwal yang diperbarui sekretariat, serta halaman data bagi warga yang sudah punya nomor anggota.',
  )
  await halaman(
    'sejarah',
    'Sejarah',
    'GKJ Bekasi didewasakan dari wilayah GKJ Jakarta pada 25 Agustus 1995. Pdt. Suwandi Martoutomo, S.Th. diteguhkan sebagai pendeta pertama pada 27 Juli 1997. Ringkasan ini menunggu penyuntingan gereja sebelum dianggap teks resmi.',
  )
  await halaman(
    'visi-misi',
    'Visi dan misi',
    'Teks visi dan misi belum diserahkan gereja. Admin dapat menggantinya dari panel halaman.',
  )
  await halaman(
    'pelayanan',
    'Pelayanan',
    'Daftar bidang pelayanan dan nama pengurus yang boleh dicantumkan masih menunggu keputusan gereja.',
  )
  await halaman(
    'kontak',
    'Kontak',
    'Telepon 0218840760. Instagram @gkjbekasi. Surel gkjbekasi@yahoo.com. Nomor dan alamat ini mengikuti keterangan yang sudah terbit di situs jemaat, dan perlu dicek ulang sebelum dianggap masih berlaku.',
  )

  const hariIni = tanggalWib()
  await prisma.renungan.upsert({
    where: { tanggal: hariIni },
    create: {
      tanggal: hariIni,
      judul: 'Renungan contoh',
      referensiAyat: 'Mazmur 23:1',
      teksAyat: 'Tuhan adalah gembalaku, takkan kekurangan aku.',
      isi: 'Teks ini contoh agar beranda dapat diperiksa. Ganti lewat panel admin sebelum situs dipakai jemaat.',
      penulis: 'Sekretariat',
      status: 'terbit',
    },
    update: {},
  })

  const warta = [
    {
      tanggal: '2017-10-15',
      tema: 'Bahasa Cinta: Waktu Berkualitas',
      bacaan: 'Ulangan 6:4-9 & Kidung Agung 8:5-7',
      pokok: 'Bahan persekutuan doa keluarga Bulan Keluarga\nPokok doa harian 16–21 Oktober\nJadwal piket ministerium September–Desember 2017\nPelayan ibadah Minggu 15 dan 22 Oktober\nLiturgi ibadah Minggu',
    },
    {
      tanggal: '2017-09-24',
      tema: 'Berbuah dalam Kemurahan Allah',
      bacaan: 'Yunus 3:10–4:11 & Matius 20:1-16',
      pokok: 'Bahan persekutuan doa keluarga\nPokok doa harian 25–30 September\nPelayan ibadah Minggu 24 September dan 1 Oktober\nLiturgi ibadah Minggu',
    },
  ]
  for (const isi of warta) {
    await prisma.warta.upsert({
      where: { tanggal: isi.tanggal },
      create: { ...isi, status: 'draf' },
      update: {},
    })
  }

  await prisma.jadwalRutin.updateMany({
    where: { nama: 'Kebaktian Umum III' },
    data: { nama: 'Ibadah Pemuda', tempat: 'Ruang induk', jamMulai: '17:00', jamSelesai: '19:00', catatan: '' },
  })
  await prisma.jadwalRutin.updateMany({
    where: { catatan: 'Contoh. Sesuaikan dengan jam yang gereja tetapkan.' },
    data: { catatan: '' },
  })

  const rutin = [
    ['Kebaktian Umum I', '06:00', '08:00', 'Ruang induk'],
    ['Kebaktian Umum II', '09:00', '11:00', 'Ruang induk'],
    ['Ibadah Pemuda', '17:00', '19:00', 'Ruang induk'],
    ['Ibadah Remaja', '09:00', '11:00', 'Ruang rapat'],
    ['Ibadah Anak Balita', '06:00', '08:00', 'Ruang Balita'],
    ['Ibadah Anak Balita', '09:00', '11:00', 'Ruang Balita'],
    ['Ibadah Anak Batita', '06:00', '08:00', 'Ruang Batita'],
    ['Ibadah Anak Batita', '09:00', '11:00', 'Ruang Batita'],
    ['Ibadah Anak Kelas Kecil', '06:00', '08:00', 'Ruang kelas kecil'],
    ['Ibadah Anak Kelas Kecil', '09:00', '11:00', 'Ruang kelas kecil'],
    ['Ibadah Anak Kelas Besar', '06:00', '08:00', 'Ruang kelas besar'],
    ['Ibadah Anak Kelas Besar', '09:00', '11:00', 'Ruang kelas besar'],
  ] as const
  for (const [nama, jamMulai, jamSelesai, tempat] of rutin) {
    const ada = await prisma.jadwalRutin.findFirst({ where: { nama, jamMulai, hari: 0 } })
    if (ada) continue
    await prisma.jadwalRutin.create({
      data: { nama, hari: 0, jamMulai, jamSelesai, tempat, bahasaIbadah: 'indonesia', catatan: '' },
    })
  }

  const agendaAda = await prisma.agenda.findFirst({
    where: { tanggal: hariIni, nama: 'Contoh kegiatan hari ini' },
  })
  if (!agendaAda) {
    await prisma.agenda.create({
      data: {
        tanggal: hariIni,
        nama: 'Contoh kegiatan hari ini',
        jamMulai: '10:00',
        tempat: 'Ruang serba guna',
        catatan: 'Hapus dari panel admin bila tidak dipakai.',
        status: 'terbit',
      },
    })
  }

  const jumlahJemaat = await prisma.anggota.count()
  if (jumlahJemaat === 0) {
    const anggota = [
      ['1001', '1990-01-15'],
      ['1002', '1992-03-20'],
      ['1003', '1988-05-05'],
    ] as const
    for (const [nomorAnggota, tanggalLahir] of anggota) {
      const hashTanggal = hashSandiTanggal(tanggalLahir)
      if (!hashTanggal) throw new Error(`Tanggal lahir ${nomorAnggota} tidak berlaku`)
      await prisma.anggota.create({
        data: { nomorAnggota, tanggalLahir, kataSandiHash: hashTanggal },
      })
    }
  }

  const semuaAnggota = await prisma.anggota.findMany({
    where: { nomorAnggota: { in: ['1001', '1002', '1003'] } },
  })
  for (const baris of semuaAnggota) {
    const sandi = sandiDariTanggal(baris.tanggalLahir)
    const hashTanggal = hashSandiTanggal(baris.tanggalLahir)
    if (!sandi || !hashTanggal || cocokSandi(sandi, baris.kataSandiHash)) continue
    await prisma.anggota.update({
      where: { id: baris.id },
      data: { kataSandiHash: hashTanggal },
    })
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (galat) => {
    console.error(galat)
    await prisma.$disconnect()
    process.exit(1)
  })
