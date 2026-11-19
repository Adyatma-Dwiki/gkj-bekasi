import type { Metadata } from 'next'
import { Sampul } from '@/components/Sampul'
import { ambil } from '@/lib/api'
import { setFoto } from '@/lib/foto'

export const metadata: Metadata = { title: 'Profil' }

type Halaman = { judul: string; isi: string }

export default async function Profil() {
  const [sejarah, visi] = await Promise.all([
    ambil<Halaman>('/v1/halaman/sejarah'),
    ambil<Halaman>('/v1/halaman/visi-misi'),
  ])
  return (
    <div className="lebar-penuh">
      <Sampul judul="Profil" gambar={setFoto.profil} keterangan="Gereja Kristen Jawa Bekasi" />
      <article className="mx-auto grid max-w-3xl gap-14 px-5 py-20">
        <Bagian judul={sejarah?.judul ?? 'Sejarah'} isi={sejarah?.isi} />
        <Bagian judul={visi?.judul ?? 'Visi dan misi'} isi={visi?.isi} />
      </article>
    </div>
  )
}

function Bagian({ judul, isi }: { judul: string; isi?: string }) {
  return (
    <section className="border-l-4 border-masa pl-6">
      <h2 className="text-3xl font-extrabold text-tinta">{judul}</h2>
      <p className="mt-4 whitespace-pre-wrap text-lg leading-8">{isi ?? 'Teks belum tersedia.'}</p>
    </section>
  )
}
