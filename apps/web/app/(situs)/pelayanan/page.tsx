import type { Metadata } from 'next'
import { Sampul } from '@/components/Sampul'
import { ambil } from '@/lib/api'
import { setFoto } from '@/lib/foto'

export const metadata: Metadata = { title: 'Pelayanan' }

export default async function Pelayanan() {
  const halaman = await ambil<{ judul: string; isi: string }>('/v1/halaman/pelayanan')
  return (
    <div className="lebar-penuh">
      <Sampul judul={halaman?.judul ?? 'Pelayanan'} gambar={setFoto.pelayanan} />
      <article className="mx-auto max-w-3xl px-5 py-20">
        <p className="whitespace-pre-wrap text-lg leading-8">{halaman?.isi ?? 'Teks belum tersedia.'}</p>
      </article>
    </div>
  )
}
