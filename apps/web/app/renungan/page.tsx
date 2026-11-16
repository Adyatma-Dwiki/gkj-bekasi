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
    <article className="mx-auto max-w-3xl px-5 py-14">
      <p className="flex gap-4 text-sm">
        <Link href={`/renungan?bulan=${geserBulan(bulan, -1)}`}>Bulan sebelumnya</Link>
        <span>{bulan}</span>
        <Link href={`/renungan?bulan=${geserBulan(bulan, 1)}`}>Bulan berikutnya</Link>
      </p>
      <ul className="mt-6 grid gap-3">
        {daftar.length === 0 ? <li>Belum ada renungan pada bulan ini.</li> : null}
        {daftar.map((item) => (
          <li key={item.tanggal}>
            <Link href={`/renungan/${item.tanggal}`}>
              {tanggalPanjang(item.tanggal)} · {item.judul}
            </Link>
            <span className="block text-sm text-lembut">{item.referensiAyat} · {item.penulis}</span>
          </li>
        ))}
      </ul>
    </article>
    </div>
  )
}
