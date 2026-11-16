import type { Metadata } from 'next'
import { Sampul } from '@/components/Sampul'
import { ambil } from '@/lib/api'
import { foto } from '@/lib/foto'

export const metadata: Metadata = { title: 'Kontak' }

export default async function Kontak() {
  const halaman = await ambil<{ isi: string }>('/v1/halaman/kontak')
  return (
    <div className="lebar-penuh">
      <Sampul judul="Kontak" gambar={foto.gedung} keterangan="JAKASAMPURNA, BEKASI BARAT" />
      <article className="mx-auto max-w-3xl px-5 py-14">
        <p className="text-lg leading-8">
          Jl. Jatiluhur Raya, Komplek Pengairan RT.001/RW.013, Kel. Jakasampurna, Kec. Bekasi Barat, Kota Bekasi 17145.
        </p>
        <p className="mt-4 whitespace-pre-wrap leading-8">{halaman?.isi}</p>
        <iframe
          title="Peta GKJ Bekasi"
          className="mt-8 h-80 w-full border border-neutral-200"
          src="https://maps.google.com/maps?q=GKJ%20Bekasi%20Jatiluhur&output=embed"
        />
      </article>
    </div>
  )
}
