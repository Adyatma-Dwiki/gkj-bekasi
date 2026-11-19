import type { Metadata } from 'next'
import Link from 'next/link'
import { Sampul } from '@/components/Sampul'
import { ambil, tanggalPanjang } from '@/lib/api'
import { foto } from '@/lib/foto'

export const metadata: Metadata = { title: 'Renungan' }

type Renungan = {
  tanggal: string
  judul: string
  referensiAyat: string
  penulis: string
}

function bulanSekarang() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit' }).format(new Date()).slice(0, 7)
}

function geserBulan(bulan: string, langkah: number) {
  const [tahun, angka] = bulan.split('-').map(Number)
  const tanggal = new Date(Date.UTC(tahun, angka - 1 + langkah, 1))
  return `${tanggal.getUTCFullYear()}-${String(tanggal.getUTCMonth() + 1).padStart(2, '0')}`
}

export default async function Arsip({ searchParams }: { searchParams: Promise<{ bulan?: string }> }) {
  const bulan = (await searchParams).bulan || bulanSekarang()
  const daftar = (await ambil<Renungan[]>(`/v1/renungan?bulan=${bulan}`)) ?? []
  return (
    <div className="lebar-penuh">
    <Sampul judul="Renungan" gambar={foto.renungan} />
    <article className="mx-auto max-w-3xl px-5 py-20">
      <p className="flex items-center justify-between gap-4 text-sm">
        <Link href={`/renungan?bulan=${geserBulan(bulan, -1)}`} className="font-semibold text-tinta no-underline hover:underline">Bulan sebelumnya</Link>
        <span className="font-judul text-2xl font-bold tabular-nums">{bulan}</span>
        <Link href={`/renungan?bulan=${geserBulan(bulan, 1)}`} className="font-semibold text-tinta no-underline hover:underline">Bulan berikutnya</Link>
      </p>
      <ul className="mt-8 divide-y divide-garis border-y border-garis">
        {daftar.length === 0 ? <li className="py-5 text-lembut">Belum ada renungan pada bulan ini.</li> : null}
        {daftar.map((item) => (
          <li key={item.tanggal}>
            <Link href={`/renungan/${item.tanggal}`} className="group block py-5 no-underline">
              <span className="block text-sm text-lembut">{tanggalPanjang(item.tanggal)}</span>
              <span className="mt-1 block text-xl font-bold text-tinta group-hover:underline">{item.judul}</span>
              <span className="mt-1 block text-sm text-lembut">
                <span className="font-semibold text-masa-tinta">{item.referensiAyat}</span>, oleh {item.penulis}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </article>
    </div>
  )
}
