import type { Metadata } from 'next'
import { Sampul } from '@/components/Sampul'
import { ambil } from '@/lib/api'
import { foto } from '@/lib/foto'

export const metadata: Metadata = { title: 'Profil' }

type Halaman = { judul: string; isi: string }

export default async function Profil() {
  const [sejarah, visi] = await Promise.all([
    ambil<Halaman>('/v1/halaman/sejarah'),
    ambil<Halaman>('/v1/halaman/visi-misi'),
  ])
  return (
    <div className="lebar-penuh">
      <Sampul judul="Profil" gambar={foto.gedung} keterangan="GEREJA KRISTEN JAWA BEKASI" />
      <article className="mx-auto grid max-w-3xl gap-10 px-5 py-14">
        <Bagian judul={sejarah?.judul ?? 'Sejarah'} isi={sejarah?.isi} />
        <Bagian judul={visi?.judul ?? 'Visi dan misi'} isi={visi?.isi} />
      </article>
    </div>
  )
}

function Bagian({ judul, isi }: { judul: string; isi?: string }) {
  return (
    <section>
      <h2 className="text-2xl text-cokelat">{judul}</h2>
      <p className="mt-3 whitespace-pre-wrap leading-7">{isi ?? 'Teks belum tersedia.'}</p>
    </section>
  )
}
