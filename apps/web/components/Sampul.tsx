import Image from 'next/image'
import type { Foto } from '@/lib/foto'

export function Sampul({
  judul,
  gambar,
  keterangan,
}: {
  judul: string
  gambar: Foto
  keterangan?: string
}) {
  return (
    <section className="relative flex min-h-72 items-end overflow-hidden bg-neutral-900 text-white">
      <Image src={gambar.src} alt={gambar.alt} fill className="object-cover" sizes="100vw" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/25" />
      <div className="relative mx-auto w-full max-w-5xl px-5 pb-8 pt-16">
        {keterangan ? <p className="text-xs tracking-[0.22em] text-white/75">{keterangan}</p> : null}
        <h1 className="mt-2 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">{judul}</h1>
      </div>
    </section>
  )
}
