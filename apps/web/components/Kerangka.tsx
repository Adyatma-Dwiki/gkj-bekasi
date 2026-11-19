import Link from 'next/link'
import { connection } from 'next/server'
import { tanggalWib } from '@gkj/shared'
import { Bawah } from '@/components/Bawah'
import { Kepala } from '@/components/Kepala'
import { masaLiturgi } from '@/lib/masa'

export async function Kerangka({ children }: { children: React.ReactNode }) {
  await connection()
  const masa = masaLiturgi(tanggalWib())
  const warna = { '--masa': masa.warna, '--masa-teks': masa.teks, '--masa-tinta': masa.tinta } as React.CSSProperties

  return (
    <div style={warna} className="flex min-h-screen flex-col bg-mori pb-16 text-tinta md:pb-0">
      <Kepala />
      <main className="flex-1 not-has-[.lebar-penuh]:mx-auto not-has-[.lebar-penuh]:w-full not-has-[.lebar-penuh]:max-w-5xl not-has-[.lebar-penuh]:px-5 not-has-[.lebar-penuh]:py-12">
        {children}
      </main>
      <footer className="border-t border-white/10 bg-nila-dalam text-white/70">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-judul text-3xl font-bold tracking-tight text-white">GKJ Bekasi</p>
            <p className="mt-3 max-w-md text-sm leading-6">
              Jl. Jatiluhur Raya, Komplek Pengairan RT.001/RW.013, Kel. Jakasampurna, Kec. Bekasi Barat, Kota Bekasi 17145.
            </p>
          </div>
          <div className="flex flex-col gap-2 text-sm md:col-span-2">
            <Link href="/profil" className="text-white no-underline hover:underline">Profil Gereja</Link>
            <Link href="/pelayanan" className="text-white no-underline hover:underline">Pelayanan</Link>
            <Link href="/jadwal" className="text-white no-underline hover:underline">Event Gereja</Link>
            <Link href="/warta" className="text-white no-underline hover:underline">Warta</Link>
          </div>
          <div className="flex flex-col gap-2 text-sm md:col-span-2">
            <Link href="/renungan" className="text-white no-underline hover:underline">Renungan</Link>
            <Link href="/kontak" className="no-underline hover:text-white hover:underline">Kontak</Link>
            <Link href="/jemaat" className="text-white no-underline hover:underline">Data Jemaat</Link>
          </div>
          <p className="flex items-start gap-3 text-sm leading-6 md:col-span-3">
            <span className="mt-1.5 block h-3 w-3 shrink-0 rounded-full bg-masa ring-2 ring-white/20" aria-hidden />
            <span>Kalender gerejawi saat ini memasuki {masa.nama}.</span>
          </p>
        </div>
        <p className="border-t border-white/10 px-5 py-4 text-center text-xs text-white/50">© 2026 ADD.</p>
      </footer>
      <Bawah />
    </div>
  )
}
