# Rencana Website Profil GKJ Bekasi

Website profil jemaat untuk Gereja Kristen Jawa Bekasi. Pengunjung membaca profil gereja, renungan hari ini, dan jadwal hari ini dalam Bahasa Indonesia. Sekretariat memperbarui kedua segmen itu dari panel admin, tanpa mengubah kode. Warga yang sudah punya nomor anggota masuk ke halaman data jemaat dan mengisi data diri, atau data keluarga bila ia kepala keluarga.

Situs lama [gkjbekasi.org](https://gkjbekasi.org) menjadi sumber konten yang harus dicek ulang bersama gereja. Teks, foto, dan data resmi (termasuk rekening persembahan) tidak disalin mentah ke kode.

## Tujuan

- Memperkenalkan GKJ Bekasi: siapa gereja ini, di mana beribadah, dan bagaimana menghubunginya.
- Menampilkan **Renungan Hari Ini** dan **Jadwal Hari Ini** yang selalu sesuai tanggal WIB.
- Memberi sekretariat cara menerbitkan konten harian sendiri.
- Memberi warga satu halaman untuk mengisi data diri atau data keluarga, setelah masuk dengan nomor anggota.
- Tetap cepat dibuka dari tautan WhatsApp, dan mudah ditemukan lewat pencarian.

## Pembaca

| Pembaca | Kebutuhan |
| --- | --- |
| Warga jemaat | Renungan dan jadwal hari ini, ibadah Minggu, kontak, serta mengisi data diri atau data keluarga |
| Tamu | Profil singkat, alamat, jam ibadah |
| Sekretariat / editor | Menulis renungan, menambah atau membatalkan kegiatan |
| Admin | Mengelola editor, halaman profil, dan daftar nomor anggota |

Masuk jemaat dan masuk admin adalah dua pintu terpisah. Jemaat tidak membuka panel admin. Editor konten tidak membuka data keluarga warga.

## Bahasa

Seluruh antarmuka dan konten memakai **Bahasa Indonesia**.

Tidak ada tombol ganti bahasa pada versi pertama. Kegiatan ibadah tetap bisa ditandai bahasa liturginya (`Indonesia`, `Jawa`, atau `campuran`) karena kebiasaan GKJ, tetapi label situs tetap Bahasa Indonesia.

Tanggal, "hari ini", dan urutan jadwal memakai zona **Asia/Jakarta (WIB)**. Pergantian hari terjadi pada pukul 00.00 WIB, bukan UTC.

## Ruang lingkup versi pertama

Halaman publik:

| Halaman | Isi |
| --- | --- |
| Beranda | Renungan hari ini, jadwal hari ini, sambutan singkat, ibadah Minggu |
| Profil | Sejarah, visi dan misi, gambaran jemaat |
| Pelayanan | Bidang pelayanan dan kontak pengurus yang boleh dipublikasikan |
| Jadwal | Ibadah rutin mingguan dan agenda tanggal tertentu |
| Renungan | Renungan hari ini dan arsip menurut tanggal |
| Kontak | Alamat, peta, telepon, email, Instagram |

Alamat publik yang sudah terbit di situs lama, untuk diverifikasi sebelum dipakai:

Jl. Jatiluhur Raya, Komplek Pengairan RT.001/RW.013, Kel. Jakasampurna, Kec. Bekasi Barat, Kota Bekasi 17145.

Halaman jemaat, hanya setelah masuk:

| Halaman | Isi |
| --- | --- |
| Masuk jemaat | Nomor anggota dan tanggal lahir |
| Data jemaat | Pertanyaan kepala keluarga, lalu formulir pribadi atau formulir keluarga |

Panel admin:

- Masuk dengan email dan kata sandi.
- Menulis, menjadwalkan, dan menerbitkan renungan.
- Mengatur jadwal rutin, menambah kegiatan pada tanggal tertentu, dan menandai pembatalan.
- Menyunting halaman profil (sejarah, visi misi, sambutan, kontak).
- Mencatat nomor anggota dan tanggal lahir, lalu melihat isian data jemaat.

Di luar versi pertama: warta jemaat PDF, galeri, siaran langsung, aplikasi seluler, donasi daring, dan rekening persembahan. Rekening hanya masuk setelah bendahara menyerahkan data yang masih berlaku, dan disimpan sebagai konten, bukan sebagai nilai tetap di kode. Warga juga tidak mendapat pencarian atau daftar seluruh jemaat.

## Segmen yang selalu diperbarui

Dua segmen ini adalah inti situs. Keduanya muncul di beranda dan punya halaman sendiri.

### Renungan harian

Satu renungan untuk satu tanggal. Beranda menampilkan renungan yang tanggalnya sama dengan hari ini di WIB dan statusnya `terbit`.

Isi satu renungan:

- tanggal
- judul
- referensi ayat (contoh: Mazmur 23:1-6)
- teks ayat, opsional
- isi renungan
- penulis
- status: `draf` atau `terbit`

Jika hari ini belum ada renungan terbit, beranda menampilkan ajakan yang tenang ("Renungan hari ini sedang disiapkan") dan tautan ke renungan terbit terakhir. Halaman arsip mengelompokkan menurut bulan.

Editor dapat menyiapkan renungan beberapa hari ke depan. Renungan bertanggal besok tidak muncul di "hari ini" sebelum tanggalnya tiba.

### Jadwal harian

"Jadwal hari ini" digabung dari tiga sumber:

1. **Jadwal rutin** — berulang tiap minggu. Contoh: Kebaktian Umum I, Minggu, 06.00, ruang induk.
2. **Agenda tanggal** — kegiatan pada satu tanggal. Contoh: persekutuan doa, rapat majelis, latihan koor.
3. **Pembatalan** — rutin atau agenda yang tidak berlangsung pada tanggal itu.

Aturan gabungan untuk suatu tanggal:

- Ambil rutin yang hari-nya cocok.
- Buang item yang dibatalkan pada tanggal itu.
- Tambahkan agenda tanggal tersebut.
- Urutkan menurut jam mulai.

Tiap item menampilkan nama, jam, tempat, bahasa ibadah bila relevan, dan catatan singkat. Item yang dibatalkan tidak disembunyikan diam-diam di halaman jadwal lengkap: ditampilkan tercoret dengan alasan singkat, supaya jemaat yang sudah punya kebiasaan jam itu melihat pengumumannya. Di kartu "Jadwal Hari Ini" pada beranda, item batal tidak ikut di daftar yang berjalan; satu baris di bawahnya menyebut pembatalan bila ada.

Jadwal rutin berubah jarang. Agenda dan pembatalan berubah kapan saja, termasuk pada hari yang sama.

## Data jemaat

Halaman ini bukan direktori publik. Pengunjung yang belum masuk tidak melihat data siapa pun. Warga yang sudah masuk melihat data warga lain hanya bila ada hubungan keluarga yang sudah disetujui di antara mereka. Tanpa hubungan itu, keduanya tidak saling melihat.

### Masuk

Admin lebih dulu mencatat dua hal untuk tiap warga yang boleh mengisi: **nomor anggota** dan **tanggal lahir**. Warga tidak membuat nomor sendiri. Editor konten tidak mengisi daftar ini.

| Isian | Aturan |
| --- | --- |
| Nomor anggota | Nomor induk yang diberikan gereja. Unik. |
| Kata sandi bawaan | Tanggal lahir warga tersebut |

Tanggal lahir diketik sebagai `DDMMYYYY`. Contoh: 25 Agustus 1995 menjadi `25081995`. Tanda pisah dan garis miring diabaikan, jadi `25-08-1995` tetap diterima. Pesan gagal selalu sama: "Nomor anggota atau tanggal lahir tidak sesuai." Nomor yang belum dicatat sekretariat tidak bisa dipakai untuk masuk.

Tanggal lahir tetap tersimpan sebagai data jemaat karena gereja memerlukannya, bukan sebagai kata sandi terpisah. Pemeriksaan masuk membandingkan tanggal yang diketik dengan tanggal lahir pada nomor itu. Percobaan masuk dibatasi.

### Pilihan formulir

Setelah masuk, bila warga belum pernah menyimpan data, halaman menampilkan satu pertanyaan:

**Apakah Anda kepala keluarga?**

| Jawaban | Formulir |
| --- | --- |
| Ya | Data diri kepala keluarga, lalu daftar anggota keluarga yang bisa ditambah satu per satu |
| Tidak | Data pribadi saja. Tidak ada daftar anggota keluarga |

Pilihan tersimpan bersama isian. Saat kembali, warga langsung melihat formulir yang sama dan dapat memperbaikinya. Mengganti jawaban "Ya" menjadi "Tidak" meminta konfirmasi, karena daftar anggota keluarga pada isian itu ikut terhapus.

### Siapa melihat siapa

Hubungan tidak disimpulkan dari kesamaan nama. Hubungan adalah tautan pada satu keluarga, dan baru berlaku setelah disetujui bila pihak lain punya akun.

| Kondisi | Yang terlihat |
| --- | --- |
| Tidak ada hubungan | Masing-masing hanya melihat formulirnya sendiri. Nama, alamat, nomor HP, dan bahkan keberadaan akun pihak lain tidak muncul. |
| Tanggungan tanpa nomor anggota | Hanya terlihat di dalam keluarga itu, oleh kepala keluarga dan oleh anggota yang hubungannya sudah disetujui. |
| Nomor anggota dimasukkan, belum disetujui | Kepala keluarga hanya melihat nomor yang ia ketik dan jenis hubungan. Data pribadi pemilik nomor tidak ikut terbaca. Pemilik nomor melihat permintaan itu, tanpa melihat isi keluarga. |
| Hubungan disetujui | Keduanya melihat lembar keluarga yang sama: kepala keluarga dan setiap anggota pada keluarga itu. Mereka tetap tidak melihat keluarga lain. |

Aturan ini diperiksa di API pada setiap permintaan, bukan hanya dengan menyembunyikan menu. Tidak ada endpoint daftar jemaat untuk sesi warga. Meminta data orang lain tanpa hubungan mengembalikan jawaban yang sama dengan data yang tidak ada, supaya warga tidak dapat menebak nomor siapa yang terdaftar lewat isi datanya.

Menolak permintaan, atau belum menjawab, sama dengan tidak ada hubungan. Satu warga hanya berada pada satu keluarga yang sudah disetujui. Permintaan kedua tidak menggantikan keluarga yang sudah ada; admin yang menyelesaikan bentroknya.

Kepala keluarga mengubah daftar keluarganya dan data tanggungan yang tidak punya akun. Anggota yang sudah tertaut mengubah data pribadinya sendiri. Ia melihat lembar keluarga, tetapi tidak mengubah data pribadi orang lain. Admin tetap dapat melihat seluruh data jemaat. Editor konten tidak.

### Isi formulir pribadi

Untuk warga yang menjawab "Tidak":

- nama lengkap
- jenis kelamin
- tempat lahir
- tanggal lahir (terisi dari data masuk, boleh diperbaiki bila keliru)
- alamat
- nomor HP
- status dalam keluarga: pasangan, anak, orang tua, atau lain
- baptisan: sudah atau belum, tanggal bila sudah
- sidi: sudah atau belum, tanggal bila sudah

### Isi formulir kepala keluarga

Semua isian pribadi di atas, ditambah status pernikahan, lalu daftar anggota keluarga. Tiap anggota keluarga memuat:

- nomor anggota, boleh kosong untuk tanggungan yang belum punya akun
- nama lengkap
- hubungan: pasangan, anak, orang tua, atau lain
- jenis kelamin
- tempat lahir dan tanggal lahir
- baptisan dan sidi, sama seperti isian pribadi

Bila nomor anggota diisi dan nomor itu ada, baris itu menjadi permintaan hubungan. Nama dan data lain pada baris tidak diisi dari akun pemilik nomor sebelum ia menyetujui. Nomor yang belum dicatat admin ditolak dengan pesan "Nomor belum tercatat. Hubungi admin." Pesan itu tidak mengembalikan data siapa pun.

NIK tidak diminta pada versi pertama.

## Arsitektur

Next.js menjadi frontend. Layanan backend terpisah menyimpan dan menyajikan konten. Pemisahan ini membuat renungan dan jadwal bisa diterbitkan tanpa membangun ulang halaman, dan API yang sama bisa dipakai klien lain nanti.

```text
gkj-bekasi/
├── apps/
│   ├── web/          Next.js — situs publik, data jemaat, dan panel admin
│   └── api/          NestJS — layanan konten dan data jemaat
├── packages/
│   └── shared/       tipe bersama (renungan, jadwal, halaman, jemaat)
├── docker-compose.yml
└── plan.md
```

| Lapisan | Pilihan | Peran |
| --- | --- | --- |
| Situs | Next.js (App Router), TypeScript, Tailwind CSS | Halaman publik dan admin |
| API | NestJS, TypeScript | Renungan, jadwal, halaman profil, autentikasi editor, data jemaat |
| Data | PostgreSQL | Sumber data tunggal |
| Akses data | Prisma | Skema dan migrasi |
| Berkas | Penyimpanan lokal pada versi pertama | Gambar profil dan gambar renungan |
| Hosting | Docker Compose: web, api, postgres, Caddy | Satu server, HTTPS |

Situs memanggil API dari server Next.js. Pengunjung tidak memegang token API. Halaman publik memakai cache dengan tag `renungan` dan `jadwal`. Saat editor menerbitkan, API meminta Next.js merevalidasi tag itu, sehingga beranda mengikuti konten baru dalam beberapa detik.

Versi pertama adalah **satu** layanan API dengan modul `auth`, `renungan`, `jadwal`, `halaman`, dan `jemaat`. Layanan tidak dipecah lebih kecil. Sesi admin dan sesi jemaat memakai cookie terpisah, sehingga masuk sebagai warga tidak membuka rute admin.

### Alur baca beranda

```text
Pengunjung
  → Next.js (server)
    → GET /v1/renungan/hari-ini
    → GET /v1/jadwal/hari-ini
  → HTML Bahasa Indonesia
```

Kedua endpoint menghitung "hari ini" di zona Asia/Jakarta di dalam API, supaya web dan klien lain sepakat.

### Alur terbit

```text
Editor menyimpan renungan status terbit
  → API menulis ke PostgreSQL
  → API memanggil revalidate Next.js (tag renungan)
  → beranda dan /renungan menampilkan konten baru
```

## Model data

### Renungan

| Kolom | Catatan |
| --- | --- |
| id | |
| tanggal | unik, tipe tanggal (tanpa jam) |
| judul | |
| referensiAyat | |
| teksAyat | boleh kosong |
| isi | teks panjang |
| penulis | |
| status | `draf` \| `terbit` |
| dibuatPada, diubahPada | |

### Jadwal rutin

| Kolom | Catatan |
| --- | --- |
| id | |
| nama | |
| hari | 0–6, Minggu = 0 |
| jamMulai, jamSelesai | jam selesai boleh kosong |
| tempat | |
| bahasaIbadah | `indonesia` \| `jawa` \| `campuran` \| kosong |
| catatan | |
| aktif | rutinitas yang dihentikan tidak dihapus |

### Agenda tanggal

| Kolom | Catatan |
| --- | --- |
| id | |
| tanggal | |
| nama | |
| jamMulai, jamSelesai | |
| tempat | |
| catatan | |
| status | `terbit` \| `draf` |

### Pembatalan

| Kolom | Catatan |
| --- | --- |
| id | |
| tanggal | |
| rutinId atau agendaId | salah satu terisi |
| alasan | kalimat singkat untuk jemaat |

### Halaman profil

| Kolom | Catatan |
| --- | --- |
| slug | `sambutan`, `sejarah`, `visi-misi`, `kontak`, `pelayanan` |
| judul | |
| isi | |
| diubahPada | |

### Pengguna staf

| Kolom | Catatan |
| --- | --- |
| id, nama, email | |
| kataSandiHash | |
| peran | `admin` \| `editor` |

Editor mengelola renungan, jadwal, dan halaman. Admin melakukan itu, mengelola pengguna staf, serta mencatat dan meninjau data jemaat. Tidak ada pendaftaran staf secara mandiri. Akun admin pertama dibuat lewat perintah seed saat pemasangan.

### Anggota

Satu baris adalah satu orang yang boleh masuk ke halaman data jemaat.

| Kolom | Catatan |
| --- | --- |
| id | |
| nomorAnggota | unik |
| tanggalLahir | dipakai untuk masuk, format simpan tanggal |
| kepalaKeluarga | `ya` \| `tidak` \| kosong bila belum memilih |
| namaLengkap, jenisKelamin, tempatLahir | kosong sampai warga mengisi |
| alamat, noHp | |
| statusDalamKeluarga | untuk yang bukan kepala: pasangan, anak, orang tua, lain |
| statusPernikahan | untuk kepala keluarga |
| baptisan, tanggalBaptis | |
| sidi, tanggalSidi | |
| diubahPada | |

### Keluarga

Satu kepala keluarga memiliki satu keluarga.

| Kolom | Catatan |
| --- | --- |
| id | |
| kepalaId | unik, merujuk ke anggota yang menjawab "Ya" |

### Anggota keluarga

Satu baris adalah satu hubungan di dalam keluarga. `anggotaId` kosong berarti tanggungan tanpa akun, dan baris itu langsung terlihat oleh anggota keluarga yang sudah berhak. `anggotaId` terisi berarti tautan ke akun warga lain: `menunggu` sampai pemilik nomor menyetujui, `aktif` sesudah itu, `ditolak` bila ia menolak.

| Kolom | Catatan |
| --- | --- |
| id | |
| keluargaId | |
| anggotaId | kosong, atau akun warga yang dihubungkan |
| status | `aktif` \| `menunggu` \| `ditolak` |
| hubungan | pasangan, anak, orang tua, lain |
| namaLengkap, jenisKelamin | untuk tanggungan tanpa akun; akun tertaut memakai datanya sendiri setelah `aktif` |
| tempatLahir, tanggalLahir | |
| baptisan, tanggalBaptis, sidi, tanggalSidi | |
| urutan | urutan tampil di formulir |

## API

Awalan `/v1`. Respons publik berbahasa Indonesia pada pesan kesalahan yang mungkin terlihat pengguna.

Publik, tanpa token:

- `GET /v1/renungan/hari-ini`
- `GET /v1/renungan?bulan=2026-10`
- `GET /v1/renungan/2026-10-22`
- `GET /v1/jadwal/hari-ini`
- `GET /v1/jadwal?dari=2026-10-01&sampai=2026-10-31`
- `GET /v1/halaman/:slug`

Admin, cookie sesi httpOnly:

- `POST /v1/auth/masuk`
- `POST /v1/auth/keluar`
- `GET /v1/auth/saya`
- `POST /v1/renungan`, `PATCH /v1/renungan/:id`, `DELETE /v1/renungan/:id`
- `POST /v1/jadwal/rutin`, `PATCH`, `DELETE`
- `POST /v1/jadwal/agenda`, `PATCH`, `DELETE`
- `POST /v1/jadwal/pembatalan`, `DELETE /v1/jadwal/pembatalan/:id`
- `PUT /v1/halaman/:slug`
- `GET` dan `POST /v1/pengguna` untuk peran admin
- `GET /v1/jemaat`, `POST /v1/jemaat`, `PATCH /v1/jemaat/:id` untuk peran admin

Jemaat, cookie sesi sendiri:

- `POST /v1/jemaat/masuk` dengan `nomorAnggota` dan tanggal lahir
- `POST /v1/jemaat/keluar`
- `GET /v1/jemaat/saya` data sendiri, permintaan hubungan yang menunggu, dan lembar keluarga yang hubungannya sudah `aktif`
- `PUT /v1/jemaat/saya` menyimpan pilihan kepala keluarga dan isian yang sesuai
- `POST /v1/jemaat/hubungan/:id/setujui` dan `POST /v1/jemaat/hubungan/:id/tolak` hanya untuk pemilik nomor yang diminta

`PUT /v1/jemaat/saya` menolak daftar anggota keluarga bila pilihan kepala keluarga adalah "Tidak". Sesi warga tidak pernah menerima daftar seluruh jemaat. Data di luar diri sendiri dan di luar hubungan `aktif` tidak ikut dalam jawaban.

`GET /v1/jadwal/hari-ini` mengembalikan objek yang sudah digabung:

```json
{
  "tanggal": "2026-10-22",
  "zona": "Asia/Jakarta",
  "berlangsung": [],
  "dibatalkan": []
}
```

Daftar publik hanya berisi renungan `terbit` dan agenda `terbit`. Draf hanya terlihat setelah masuk.

## Halaman web

Rute publik:

- `/` beranda
- `/profil`
- `/pelayanan`
- `/jadwal`
- `/renungan`
- `/renungan/[tanggal]`
- `/kontak`

Rute jemaat, di luar indeks pencarian:

- `/jemaat/masuk` nomor anggota dan tanggal lahir
- `/jemaat` formulir data. Belum masuk akan diarahkan ke halaman masuk

Rute admin, di luar indeks pencarian:

- `/admin/masuk`
- `/admin` ringkasan hari ini: sudah ada renungan atau belum, jumlah kegiatan
- `/admin/renungan`
- `/admin/jadwal`
- `/admin/halaman`
- `/admin/pengguna` hanya admin
- `/admin/jemaat` hanya admin: tambah nomor anggota beserta tanggal lahir, lihat dan perbaiki isian

Beranda, dari atas ke bawah pada ponsel:

1. Nama gereja dan kalimat sambutan satu baris.
2. Kartu **Renungan Hari Ini**: judul, ayat, cuplikan, tautan "Baca selengkapnya".
3. Kartu **Jadwal Hari Ini**: jam dan nama kegiatan.
4. Ibadah Minggu yang diambil dari jadwal rutin hari Minggu.
5. Jalan ke profil, jadwal lengkap, kontak, dan tautan **Data Jemaat**.

Nada visual mengikuti struktur situs referensi di bawah. Beranda dibuka foto penuh, sapaan besar, lalu bagian putih untuk renungan, jadwal, dan ibadah Minggu. Warna hijau dan kata-kata tetap milik GKJ Bekasi. Foto di `apps/web/public/gambar` diambil dari dokumentasi ibadah jemaat, didaftar di `apps/web/lib/foto.ts`. Foto eksterior gedung belum ada. Teks ayat tetap lebih mudah dibaca daripada dekorasi, dan tautan tetap besar.

## Admin, dari sisi sekretariat

1. Masuk ke `/admin/masuk`.
2. Ringkasan menunjukkan tanggal WIB dan status renungan hari ini.
3. Untuk renungan: pilih tanggal, isi judul, ayat, dan isi, simpan draf atau terbitkan.
4. Untuk jadwal: ubah rutin bila jam ibadah berubah; tambah agenda untuk kegiatan satu hari; batalkan item bila kegiatan tidak jadi.
5. Pratinjau memakai data yang sama dengan situs publik.
6. Setelah terbit, beranda mengikuti tanpa deploy.

Kata sandi staf disimpan sebagai hash. Sesi staf dan sesi jemaat masing-masing berakhir dalam 12 jam. Percobaan masuk dibatasi pada kedua pintu.

## Jemaat, dari sisi warga

1. Membuka **Data Jemaat**, lalu masuk di `/jemaat/masuk`.
2. Mengisi nomor anggota dan tanggal lahir (`DDMMYYYY`).
3. Menjawab **Apakah Anda kepala keluarga?**
4. Jika ya, mengisi data diri dan menambah anggota keluarga. Jika tidak, mengisi data pribadi saja.
5. Bila ada permintaan hubungan, menyetujui atau menolaknya. Sebelum disetujui, kedua pihak belum saling melihat.
6. Menyimpan. Kunjungan berikutnya membuka isian sendiri dan, hanya bila hubungan sudah aktif, lembar keluarga itu.

Admin menyiapkan nomor itu lebih dulu di `/admin/jemaat`. Tanpa catatan nomor dan tanggal lahir, langkah 2 gagal dengan pesan yang sama seperti tanggal lahir yang keliru.

## Tahapan

### 1. Fondasi

- Monorepo pnpm, `apps/web`, `apps/api`, `packages/shared`.
- Next.js dan NestJS berjalan lokal.
- PostgreSQL, skema Prisma, seed satu admin.
- Compose untuk web, api, dan database.

Selesai bila `GET /v1/renungan/hari-ini` menjawab tanggal WIB hari ini, meski datanya masih kosong.

### 2. Situs profil

- Tata letak, navigasi, beranda, profil, pelayanan, kontak.
- Halaman profil diisi dari API.
- Konten awal dimasukkan setelah gereja mengonfirmasi teks dan foto.

Selesai bila kelima halaman profil bisa dibuka di ponsel dan desktop, dengan data dari API.

### 3. Renungan dan jadwal

- Modul API, aturan gabungan jadwal, dan pengujian tanggal WIB (termasuk sekitar tengah malam).
- Kartu beranda, halaman `/renungan`, `/renungan/[tanggal]`, dan `/jadwal`.
- Revalidasi cache saat konten terbit.
- New Requirement:
  - Jadwal ibadah 3 umum diganti dengan ibadah Pemuda, pukul 17.00 di ruang induk
  - Jadwal Ibadah remaja jam 09.00 WIB di ruang rapat
  - Jadwal ibadah anak balita, 06.00 WIB dan 09.00 WIB di ruang Balita
  - Jadwal ibadah anak batita, 06.00 WIB dan 09.00 WIB di ruang Batita
  - Jadwal ibadah anak kelas kecil, 06.00 WIB dan 09.00 WIB di ruang kelas kecil
  - Jadwal Ibadah anak kelas Besar, 06.00 WIB dan 09.00 WIB di ruang kelas besar
Selesai bila mengubah data lewat API langsung terlihat di beranda, dan jadwal hari Minggu hanya muncul pada hari Minggu.

### 4. Panel admin

- Masuk, keluar, peran editor dan admin.
- Formulir renungan, jadwal rutin, agenda, pembatalan, dan halaman profil.
- Ringkasan "renungan hari ini belum terbit".

Selesai bila seorang editor, tanpa bantuan pengembang, dapat menjadwalkan renungan besok dan membatalkan satu kegiatan hari ini, lalu keduanya benar di situs publik.

### 5. Data jemaat

- Catatan nomor anggota dan tanggal lahir oleh admin.
- Halaman masuk jemaat dan cookie sesi yang terpisah dari admin.
- Pertanyaan kepala keluarga, formulir pribadi, dan formulir keluarga.
- Hubungan keluarga yang harus disetujui sebelum dua akun saling melihat.
- Pemeriksaan di API: tanpa hubungan, data pihak lain tidak keluar.

Selesai bila kepala keluarga dapat menyimpan tanggungan tanpa nomor dan melihatnya lagi setelah masuk ulang. Dua warga tanpa hubungan tidak saling melihat. Setelah nomor anggota dimasukkan, pemilik nomor hanya melihat permintaan itu; data pribadinya belum terbaca oleh kepala keluarga. Setelah disetujui, keduanya melihat lembar keluarga yang sama, dan warga di luar keluarga itu tetap tidak melihatnya. Nomor yang tidak dicatat admin tidak bisa masuk.

### 6. Siap tayang

- Metadata, peta situs, dan halaman 404 berbahasa Indonesia.
- HTTPS lewat Caddy.
- Cadangan PostgreSQL harian.
- Akun admin awal diganti kata sandinya, lalu situs diarahkan ke domain yang gereja tentukan.

## Pengujian

- Unit pada penggabungan jadwal: rutin saja, rutin ditambah agenda, rutin dibatalkan, agenda draf tidak muncul, urutan jam.
- Tanggal: 23.30 WIB dan 00.30 WIB tetap pada hari yang benar.
- API menolak draf untuk permintaan publik.
- Editor tidak dapat mengelola pengguna atau data jemaat. Admin dapat.
- Masuk jemaat: `25081995` dan `25-08-1995` keduanya cocok untuk 25 Agustus 1995. Tanggal yang salah dan nomor yang belum tercatat mendapat pesan yang sama.
- Formulir "Tidak" menolak anggota keluarga. Mengganti "Ya" menjadi "Tidak" menghapus daftar keluarga hanya setelah konfirmasi.
- Satu sesi jemaat tidak dapat membuka `/admin`.
- Dua warga tanpa hubungan: masing-masing jawaban `GET /v1/jemaat/saya` tidak memuat id, nama, atau nomor pihak lain.
- Hubungan `menunggu` tidak membuka alamat atau nomor HP. Hubungan `aktif` membuka lembar keluarga itu saja. Hubungan `ditolak` kembali seperti tidak ada hubungan.
- Warga pada keluarga lain, dan warga yang menjawab "Tidak" tanpa hubungan aktif, tidak melihat lembar tersebut.
- Pengecekan manual di peramban: beranda, membuka renungan, arsip, jadwal mingguan, masuk admin, terbitkan renungan, batalkan kegiatan, lihat hasilnya di beranda. Lalu masuk sebagai jemaat, isi kedua jenis formulir, dan buka kembali. Ulangi pada lebar ponsel.

## Keputusan yang sudah diambil

- Next.js untuk tampilan, NestJS untuk layanan konten, PostgreSQL untuk data.
- Satu layanan API, bukan beberapa layanan kecil.
- Bahasa Indonesia saja pada versi pertama.
- "Hari ini" dihitung di API pada zona Asia/Jakarta.
- Jemaat masuk lewat pintu sendiri, dengan nomor anggota dan tanggal lahir, hanya untuk mengisi datanya.
- Jawaban "Ya" pada kepala keluarga membuka formulir keluarga. Jawaban "Tidak" membuka formulir pribadi.
- Dua warga saling melihat data hanya bila hubungan keluarganya berstatus `aktif`. Tanpa hubungan, mereka tidak saling melihat.
- Rekening dan warta jemaat menunggu data resmi dan masuk setelah versi pertama.

## Yang perlu dikonfirmasi gereja

Konten, bukan pilihan teknis:

- Teks sejarah, visi, misi, dan sambutan yang boleh tayang.
- Daftar ibadah rutin yang berlaku sekarang (jumlah kebaktian Minggu, jam, tempat, bahasa ibadah).
- Nama bidang pelayanan dan siapa yang boleh dicantumkan.
- Foto yang hak pakainya jelas.
- Domain dan siapa yang memegang DNS serta hosting.
- Dua atau tiga orang editor pertama.
- Contoh nyata nomor anggota, dan berkas awal nomor beserta tanggal lahir yang boleh dimasukkan admin.
- Daftar isian keluarga yang wajib, dan apakah status baptisan serta sidi tetap dipakai.

## Referensi tampilan

https://gms.church/

## Color palet
- Black
- White 
- Chocolate `#4A2C17` 