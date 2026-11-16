import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Sampul } from '@/components/Sampul'
import { ambil, tanggalPanjang } from '@/lib/api'
import { foto } from '@/lib/foto'

type Renungan = {
  tanggal: string
  judul: string
  referensiAyat: string
  teksAyat: string
  isi: string
  penulis: string
}

export async function generateMetadata({ params }: { params: Promise<{ tanggal: string }> }): Promise<Metadata> {
  const { tanggal } = await params
  const renungan = await ambil<Renungan>(`/v1/renungan/${tanggal}`)
  return { title: renungan?.judul ?? 'Renungan' }
}

export default async function Bacaan({ params }: { params: Promise<{ tanggal: string }> }) {
  const { tanggal } = await params
  const renungan = await ambil<Renungan>(`/v1/renungan/${tanggal}`)
  if (!renungan) notFound()
  return (
    <div className="lebar-penuh">
      <Sampul judul={renungan.judul} gambar={foto.renungan} keterangan={tanggalPanjang(renungan.tanggal).toUpperCase()} />
      <article className="mx-auto max-w-3xl px-5 py-14">
        <p className="ayat text-xl text-cokelat">{renungan.referensiAyat}</p>
        {renungan.teksAyat ? <p className="ayat mt-3 text-lg italic">{renungan.teksAyat}</p> : null}
        <p className="mt-6 whitespace-pre-wrap text-lg leading-8">{renungan.isi}</p>
        <p className="mt-6 text-sm text-lembut">{renungan.penulis}</p>
        <Link href="/renungan" className="mt-8 inline-block text-sm font-semibold no-underline">Arsip renungan</Link>
      </article>
    </div>
  )
}
