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
      <Sampul judul={renungan.judul} gambar={foto.renungan} keterangan={tanggalPanjang(renungan.tanggal)} />
      <article className="mx-auto max-w-3xl px-5 py-20">
        <p className="text-sm font-semibold text-masa-tinta">{renungan.referensiAyat}</p>
        {renungan.teksAyat ? (
          <blockquote className="ayat mt-4 border-l-4 border-masa pl-6 text-2xl leading-snug text-tinta">{renungan.teksAyat}</blockquote>
        ) : null}
        <p className="mt-10 whitespace-pre-wrap text-lg leading-8">{renungan.isi}</p>
        <p className="mt-8 text-sm text-lembut">Ditulis oleh {renungan.penulis}</p>
        <Link href="/renungan" className="mt-8 inline-block border-b-2 border-masa pb-0.5 text-sm font-semibold text-tinta no-underline">Arsip renungan</Link>
      </article>
    </div>
  )
}
