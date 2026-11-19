import Image from 'next/image'
import Link from 'next/link'
import { Kalender, type HariKalender } from '@/components/Kalender'
import { ambil, tanggalPanjang } from '@/lib/api'
import { Geser } from '@/components/Geser'
import { Lembar } from '@/components/Lembar'
import { akhirBulan, bulanSah, geserBulan, keKalender, type JawabanJadwal } from '@/lib/bulan'
import { foto, setFoto } from '@/lib/foto'
import type { DaftarWarta } from '@/lib/warta'
import { tanggalWib } from '@gkj/shared'

type Renungan = {
  judul: string
  referensiAyat: string
  teksAyat: string
  isi: string
  penulis: string
  tanggal: string
}

type HariIni = {
  tanggal: string
  renungan: Renungan | null
  terakhir: Renungan | null
}

type Item = { nama: string; jamMulai: string; tempat: string; sumber: 'rutin' | 'agenda' }
type Jadwal = { berlangsung: Item[]; dibatalkan: Array<Item & { alasan: string }> }
type Halaman = { isi: string }

const ALAMAT = 'Jl. Jatiluhur Raya, Komplek Pengairan RT.001/RW.013, Kel. Jakasampurna, Kec. Bekasi Barat, Kota Bekasi 17145'
const PETA = 'https://maps.google.com/?q=GKJ%20Bekasi%20Jatiluhur'

function kalimatPertama(teks: string) {
  const batas = teks.search(/[.!?](\s|$)/)
  return batas === -1 ? teks : teks.slice(0, batas + 1)
}

function tambahHari(iso: string, jumlah: number) {
  const [tahun, bulan, hari] = iso.split('-').map(Number)
  return new Date(Date.UTC(tahun, bulan - 1, hari + jumlah)).toISOString().slice(0, 10)
}

function jamWib() {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date())
}

function ibadahBerikut(hari: HariKalender[], hariIni: string) {
  const sekarang = jamWib()
  for (const satu of hari) {
    const item = satu.item
      .filter((isi) => isi.kelompok === 'ibadah' && !isi.batal && (satu.tanggal > hariIni || isi.jamMulai > sekarang))
      .sort((a, b) => a.jamMulai.localeCompare(b.jamMulai))[0]
    if (item) return { tanggal: satu.tanggal, item }
  }
  return null
}

function hariDanTanggal(iso: string) {
  const [tahun, bulan, hari] = iso.split('-').map(Number)
  return new Intl.DateTimeFormat('id-ID', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).format(
    new Date(Date.UTC(tahun, bulan - 1, hari, 12)),
  )
}

export default async function Beranda({ searchParams }: { searchParams: Promise<{ bulan?: string }> }) {
  const bulan = bulanSah((await searchParams).bulan)
  const hariIni = tanggalWib()
  const [renungan, jadwal, sambutan, sebulan, dekat, warta] = await Promise.all([
    ambil<HariIni>('/v1/renungan/hari-ini'),
    ambil<Jadwal>('/v1/jadwal/hari-ini'),
    ambil<Halaman>('/v1/halaman/sambutan'),
    ambil<JawabanJadwal>(`/v1/jadwal?dari=${bulan}-01&sampai=${akhirBulan(bulan)}`),
    ambil<JawabanJadwal>(`/v1/jadwal?dari=${hariIni}&sampai=${tambahHari(hariIni, 13)}`),
    ambil<DaftarWarta>('/v1/warta'),
  ])
  const tampil = renungan?.renungan
  const eventHariIni = (jadwal?.berlangsung ?? []).filter((item) => item.sumber === 'agenda')
  const batalHariIni = (jadwal?.dibatalkan ?? []).filter((item) => item.sumber === 'agenda')
  const berikut = ibadahBerikut(keKalender(dekat), hariIni)

  return (
    <div className="lebar-penuh">
      <section className="relative isolate -mt-16 overflow-hidden bg-nila text-white">
        <div className="absolute inset-0 -z-10">
          <Geser foto={setFoto.beranda} priority kelasTitik="bottom-6 sm:justify-end sm:pr-8" />
          <div className="absolute inset-0 bg-gradient-to-t from-nila via-nila/55 to-nila/30" />
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-nila/70 to-transparent" />
        </div>
        <div className="pointer-events-none mx-auto flex min-h-[88svh] max-w-6xl flex-col justify-end px-5 pb-16 pt-32 sm:px-8 md:pb-20">
          <p className="text-sm font-medium text-white/80">Gereja Kristen Jawa Bekasi, Jakasampurna</p>
          <h1 className="mt-4 max-w-5xl text-[clamp(2.5rem,6.4vw,5.5rem)] font-extrabold leading-[0.92] tracking-[-0.04em]">
            Dewasa dalam iman, terdepan dalam pewartaan dan pembaharuan masyarakat.
          </h1>
          {sambutan?.isi ? <p className="mt-6 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">{kalimatPertama(sambutan.isi)}</p> : null}
          <div className="pointer-events-auto mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a href="#ibadah" className="inline-flex min-h-12 items-center rounded-full bg-masa px-6 text-[15px] font-semibold text-masa-teks no-underline hover:brightness-110">
              Jadwal ibadah
            </a>
            <a href="#kunjungi" className="inline-flex min-h-12 items-center border-b-2 border-white/60 text-[15px] font-semibold text-white no-underline hover:border-white">
              Rencana kunjungan
            </a>
          </div>
          {berikut ? (
            <p className="mt-10 max-w-xl border-l-4 border-masa pl-4 text-sm leading-6 text-white/85">
              <span className="block font-semibold text-white">Ibadah berikutnya</span>
              {hariDanTanggal(berikut.tanggal)}, pukul <span className="tabular-nums">{berikut.item.jamMulai}</span> WIB. {berikut.item.nama}.
            </p>
          ) : null}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="text-5xl font-extrabold tracking-[-0.035em] text-tinta">Hari ini</h2>
          <p className="text-sm text-lembut">{renungan ? tanggalPanjang(renungan.tanggal) : tanggalPanjang(hariIni)}</p>
        </div>
        <div className="mt-10 grid gap-12 lg:grid-cols-12">
          <article className="lg:col-span-8">
            {tampil ? (
              <>
                <p className="text-sm font-semibold text-masa-tinta">Renungan, {tampil.referensiAyat}</p>
                {tampil.teksAyat ? (
                  <blockquote className="ayat mt-4 border-l-4 border-masa pl-6 text-2xl leading-snug text-tinta sm:text-3xl">{tampil.teksAyat}</blockquote>
                ) : null}
                <h3 className="mt-8 text-2xl font-bold">{tampil.judul}</h3>
                <p className="mt-3 line-clamp-3 max-w-2xl leading-7 text-lembut">{tampil.isi}</p>
                <Link href={`/renungan/${tampil.tanggal}`} className="mt-5 inline-block border-b-2 border-masa pb-0.5 text-sm font-semibold text-tinta no-underline">
                  Baca renungan
                </Link>
              </>
            ) : (
              <>
                <p className="text-2xl font-bold">Renungan hari ini sedang disiapkan.</p>
                {renungan?.terakhir ? (
                  <Link href={`/renungan/${renungan.terakhir.tanggal}`} className="mt-5 inline-block border-b-2 border-masa pb-0.5 text-sm font-semibold text-tinta no-underline">
                    Baca renungan terakhir
                  </Link>
                ) : null}
              </>
            )}
          </article>
          <aside className="lg:col-span-4 lg:border-l lg:border-garis lg:pl-10">
            <h3 className="text-lg font-bold">Event hari ini</h3>
            <ul className="mt-4 divide-y divide-garis border-y border-garis">
              {eventHariIni.length === 0 ? <li className="py-4 text-sm text-lembut">Tidak ada event hari ini.</li> : null}
              {eventHariIni.map((item) => (
                <li key={`${item.jamMulai}-${item.nama}`} className="flex gap-4 py-4">
                  <span className="w-12 shrink-0 font-semibold tabular-nums text-masa-tinta">{item.jamMulai}</span>
                  <span>
                    <span className="block font-medium">{item.nama}</span>
                    <span className="block text-sm text-lembut">{item.tempat}</span>
                  </span>
                </li>
              ))}
            </ul>
            {batalHariIni.length > 0 ? (
              <p className="mt-4 text-sm text-lembut">Dibatalkan: {batalHariIni.map((item) => `${item.nama} (${item.alasan})`).join(', ')}.</p>
            ) : null}
            <Link href="/jadwal" className="mt-5 inline-block border-b-2 border-masa pb-0.5 text-sm font-semibold text-tinta no-underline">
              Semua event gereja
            </Link>
          </aside>
        </div>
      </section>

      {warta?.terbaru ? (
        <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
          <Lembar warta={warta.terbaru} ringkas judul="Warta jemaat terbaru" />
          <Link href="/warta" className="mt-6 inline-block border-b-2 border-masa pb-0.5 text-sm font-semibold text-tinta no-underline">
            Arsip warta
          </Link>
        </section>
      ) : null}

      <section id="ibadah" className="scroll-mt-20 border-y border-garis bg-white">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <Kalender
            key={bulan}
            padat
            jalur="/"
            judul="Jadwal"
            bulan={bulan}
            sebelumnya={geserBulan(bulan, -1)}
            berikutnya={geserBulan(bulan, 1)}
            hari={keKalender(sebulan)}
            hariIni={hariIni}
          />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <h2 className="text-5xl font-extrabold tracking-[-0.035em] text-tinta">Kenali gereja</h2>
        <div className="mt-10 grid gap-4 md:h-[560px] md:grid-cols-3 md:grid-rows-2">
          <Pintu href="/profil" judul="Profil dan sejarah" gambar={foto.gedung} besar />
          <Pintu href="/jadwal" judul="Event gereja" gambar={foto.ibadah} />
          <Pintu href="/pelayanan" judul="Pelayanan" gambar={foto.pelayanan} />
        </div>
      </section>

      <section id="kunjungi" className="scroll-mt-20 bg-nila text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-5xl font-extrabold tracking-[-0.035em]">Kunjungi kami</h2>
            <p className="mt-6 max-w-xl text-lg leading-8 text-white/85">{ALAMAT}.</p>
          </div>
          <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:justify-end">
            <a href={PETA} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center rounded-full bg-masa px-6 text-[15px] font-semibold text-masa-teks no-underline hover:brightness-110">
              Buka di Google Maps
            </a>
            <a href="tel:0218840760" className="text-lg font-semibold tabular-nums text-white no-underline hover:underline">
              021 884 0760
            </a>
            <Link href="/kontak" className="text-sm text-white/75 no-underline hover:text-white hover:underline">
              Kontak lengkap
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

function Pintu({ href, judul, gambar, besar = false }: { href: string; judul: string; gambar: { src: string; alt: string }; besar?: boolean }) {
  return (
    <Link href={href} className={`group relative block h-64 overflow-hidden rounded-2xl no-underline md:h-auto ${besar ? 'md:col-span-2 md:row-span-2' : ''}`}>
      <Image src={gambar.src} alt={gambar.alt} fill className="object-cover transition duration-700 group-hover:scale-[1.03]" sizes={besar ? '(min-width: 768px) 66vw, 100vw' : '(min-width: 768px) 33vw, 100vw'} />
      <div className="absolute inset-0 bg-gradient-to-t from-nila/90 via-nila/20 to-transparent" />
      <span className={`absolute bottom-6 left-6 font-judul font-bold tracking-tight text-white ${besar ? 'text-4xl' : 'text-2xl'}`}>{judul}</span>
    </Link>
  )
}
