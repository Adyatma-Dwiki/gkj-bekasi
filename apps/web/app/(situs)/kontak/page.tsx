import type { Metadata } from 'next'
import { Sampul } from '@/components/Sampul'
import { ambil } from '@/lib/api'
import { foto } from '@/lib/foto'

export const metadata: Metadata = { title: 'Kontak' }

export default async function Kontak() {
  const halaman = await ambil<{ isi: string }>('/v1/halaman/kontak')
  return (
    <div className="lebar-penuh">
      <Sampul judul="Kontak" gambar={foto.gedung} keterangan="Jakasampurna, Bekasi Barat" />
      <article className="mx-auto max-w-3xl px-5 py-20">
        <p className="text-lg leading-8">
          Jl. Jatiluhur Raya, Komplek Pengairan RT.001/RW.013, Kel. Jakasampurna, Kec. Bekasi Barat, Kota Bekasi 17145.
        </p>
        <p className="mt-4 whitespace-pre-wrap leading-8">{halaman?.isi}</p>
        <iframe
          title="Peta GKJ Bekasi"
          className="mt-10 h-96 w-full rounded-2xl border border-garis"
          src="https://maps.google.com/maps?q=GKJ%20Bekasi%20Jatiluhur&output=embed"
        />
      </article>
    </div>
  )
}
