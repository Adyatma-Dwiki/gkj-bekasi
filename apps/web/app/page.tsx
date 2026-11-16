import Image from 'next/image'
import Link from 'next/link'
import { ambil, tanggalPanjang } from '@/lib/api'
import { foto } from '@/lib/foto'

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

type Item = { nama: string; jamMulai: string; tempat: string; bahasaIbadah: string | null }
type Jadwal = { berlangsung: Item[]; dibatalkan: Array<Item & { alasan: string }> }
type Rutin = Item & { hari: number; catatan: string | null }
type Halaman = { isi: string }

function kalimatPertama(teks: string) {
  const batas = teks.search(/[.!?](\s|$)/)
  return batas === -1 ? teks : teks.slice(0, batas + 1)
}

const pintu = [
  { href: '/profil', judul: 'Profil', gambar: foto.gedung },
  { href: '/jadwal', judul: 'Jadwal', gambar: foto.ibadah },
  { href: '/pelayanan', judul: 'Pelayanan', gambar: foto.pelayanan },
] as const

export default async function Beranda() {
  const [renungan, jadwal, rutin, sambutan] = await Promise.all([
    ambil<HariIni>('/v1/renungan/hari-ini'),
    ambil<Jadwal>('/v1/jadwal/hari-ini'),
    ambil<Rutin[]>('/v1/jadwal/rutin'),
    ambil<Halaman>('/v1/halaman/sambutan'),
  ])
  const tampil = renungan?.renungan
  const minggu = (rutin ?? []).filter((item) => item.hari === 0)
  const pita = minggu.map((item) => `${item.jamMulai} ${item.nama}`).join('   ·   ')

  return (
    <div className="lebar-penuh">
      <section className="relative flex min-h-svh items-center justify-center overflow-hidden bg-black text-white">
        <Image src={foto.beranda.src} alt={foto.beranda.alt} fill priority className="object-cover" sizes="100vw" />
        <div className="absolute inset-0 bg-black/55" />
        <div className="relative px-6 pb-16 text-center">
          <p className="text-xs font-semibold tracking-[0.35em]">GEREJA KRISTEN JAWA BEKASI</p>
          <h1 className="skrip mt-4 text-7xl leading-none sm:text-8xl">Selamat datang</h1>
          {sambutan?.isi ? <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-white/85">{kalimatPertama(sambutan.isi)}</p> : null}
          <Link
            href="/jadwal"
            className="mt-8 inline-block border border-white px-8 py-3 text-xs font-semibold tracking-[0.25em] text-white no-underline hover:bg-white hover:text-black"
          >
            LIHAT JADWAL
          </Link>
        </div>
      </section>

      {pita ? (
        <div className="overflow-hidden bg-cokelat py-3 text-xs font-semibold tracking-[0.18em] text-white">
          <div className="pita">
            <span className="px-6">{`IBADAH MINGGU   ·   ${pita}   ·   `}</span>
            <span className="px-6" aria-hidden="true">{`IBADAH MINGGU   ·   ${pita}   ·   `}</span>
          </div>
        </div>
      ) : null}

      <div className="mx-auto max-w-6xl px-5 py-16">
        <p className="text-xs font-semibold tracking-[0.28em] text-neutral-500">
          {renungan ? tanggalPanjang(renungan.tanggal).toUpperCase() : 'HARI INI'}
        </p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight">Hari ini</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <article className="border border-neutral-200 p-6">
            <h3 className="text-xs font-semibold tracking-[0.22em] text-neutral-500">RENUNGAN</h3>
            {tampil ? (
              <div className="mt-4">
                <p className="text-2xl font-semibold tracking-tight">{tampil.judul}</p>
                <p className="ayat mt-3 text-lg text-cokelat">{tampil.referensiAyat}</p>
                {tampil.teksAyat ? <p className="ayat mt-2 italic text-neutral-600">{tampil.teksAyat}</p> : null}
                <p className="mt-4 line-clamp-4 leading-7">{tampil.isi}</p>
                <Link href={`/renungan/${tampil.tanggal}`} className="mt-5 inline-block text-sm font-semibold tracking-wide text-cokelat no-underline">
                  Baca selengkapnya
                </Link>
              </div>
            ) : (
              <div className="mt-4">
                <p>Renungan hari ini sedang disiapkan.</p>
                {renungan?.terakhir ? (
                  <Link href={`/renungan/${renungan.terakhir.tanggal}`} className="mt-4 inline-block text-sm font-semibold text-cokelat no-underline">
                    Baca renungan terakhir
                  </Link>
                ) : null}
              </div>
            )}
          </article>
          <article className="border border-neutral-200 p-6">
            <h3 className="text-xs font-semibold tracking-[0.22em] text-neutral-500">JADWAL</h3>
            <div className="mt-4 grid gap-4">
              {(jadwal?.berlangsung.length ?? 0) === 0 ? <p>Tidak ada kegiatan terjadwal.</p> : null}
              {jadwal?.berlangsung.map((item) => (
                <p key={`${item.jamMulai}-${item.nama}`}>
                  <span className="text-lg font-semibold">{item.jamMulai}</span>
                  <span className="mt-1 block">{item.nama}</span>
                  <span className="block text-sm text-neutral-500">{item.tempat}</span>
                </p>
              ))}
              {(jadwal?.dibatalkan.length ?? 0) > 0 ? (
                <p className="text-sm text-neutral-500">
                  Dibatalkan. {jadwal?.dibatalkan.map((item) => `${item.nama} (${item.alasan})`).join(', ')}
                </p>
              ) : null}
              <Link href="/jadwal" className="text-sm font-semibold text-cokelat no-underline">
                Jadwal lengkap
              </Link>
            </div>
          </article>
        </div>

        <section className="mt-16">
          <h2 className="text-3xl font-semibold tracking-tight">Ibadah Minggu</h2>
          {minggu.length === 0 ? (
            <p className="mt-4">Jadwal ibadah Minggu belum diumumkan.</p>
          ) : (
            <ul className="mt-6 divide-y divide-neutral-200 border-y border-neutral-200">
              {minggu.map((item) => (
                <li key={item.nama} className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between">
                  <span>
                    <span className="text-lg font-semibold">{item.jamMulai}</span>
                    <span className="ml-3">{item.nama}</span>
                  </span>
                  <span className="text-sm text-neutral-500">
                    {item.tempat}
                    {item.catatan ? ` · ${item.catatan}` : ''}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-16">
          <h2 className="text-3xl font-semibold tracking-tight">Kenali gereja</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {pintu.map((item) => (
              <Link key={item.href} href={item.href} className="group relative block h-72 overflow-hidden no-underline">
                <Image src={item.gambar.src} alt={item.gambar.alt} fill className="object-cover transition duration-500 group-hover:scale-105" sizes="(min-width: 768px) 33vw, 100vw" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-black/10" />
                <span className="absolute bottom-5 left-5 text-2xl font-semibold text-white">{item.judul}</span>
              </Link>
            ))}
          </div>
        </section>

        <p className="mt-12">
          <Link href="/kontak" className="mr-6 text-sm font-semibold no-underline">
            Kontak
          </Link>
          <Link href="/jemaat" className="text-sm font-semibold no-underline">
            Data Jemaat
          </Link>
        </p>
      </div>
    </div>
  )
}
