import Image from 'next/image'
import type { Foto } from '@/lib/foto'
import { Geser } from './Geser'

export function Sampul({
  judul,
  gambar,
  keterangan,
}: {
  judul: string
  gambar: Foto | readonly Foto[]
  keterangan?: string
}) {
  const daftar = 'src' in gambar ? [gambar] : gambar
  const bergeser = daftar.length > 1
  const tunggal = daftar[0]

  return (
    <section className="relative isolate overflow-hidden bg-nila text-white">
      <div className="absolute inset-0 -z-10">
        {bergeser ? (
          <Geser foto={daftar} kelasTitik="bottom-4 sm:justify-end sm:pr-8" />
        ) : tunggal ? (
          <Image src={tunggal.src} alt={tunggal.alt} fill className="object-cover" sizes="100vw" />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-nila via-nila/60 to-nila/20" />
      </div>
      <div className="pointer-events-none mx-auto flex min-h-[340px] max-w-6xl flex-col justify-end px-5 pb-12 pt-24 sm:px-8 md:min-h-[420px] md:pb-16">
        {keterangan ? <p className="text-sm font-medium text-white/75">{keterangan}</p> : null}
        <h1 className="mt-2 max-w-3xl text-[clamp(2.5rem,6vw,4.75rem)] font-extrabold leading-[0.95] tracking-[-0.035em]">{judul}</h1>
      </div>
    </section>
  )
}
