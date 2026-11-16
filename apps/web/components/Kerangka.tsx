import Link from 'next/link'
import { Kepala } from '@/components/Kepala'

export function Kerangka({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Kepala />
      <main className="flex-1 not-has-[.lebar-penuh]:mx-auto not-has-[.lebar-penuh]:max-w-5xl not-has-[.lebar-penuh]:px-5 not-has-[.lebar-penuh]:py-10">
        {children}
      </main>
      <footer className="bg-black text-white/70">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-12 sm:grid-cols-2">
          <div>
            <p className="text-lg font-semibold text-white">GKJ Bekasi</p>
            <p className="mt-2 max-w-md text-sm leading-6">
              Jl. Jatiluhur Raya, Komplek Pengairan RT.001/RW.013, Kel. Jakasampurna, Kec. Bekasi Barat, Kota Bekasi 17145.
            </p>
          </div>
          <div className="flex flex-col gap-2 text-sm sm:items-end">
            <Link href="/jemaat" className="text-white no-underline">
              Data Jemaat
            </Link>
            <Link href="/kontak" className="text-white/70 no-underline">
              Kontak
            </Link>
            <Link href="/admin/masuk" className="text-white/50 no-underline">
              Panel pengurus
            </Link>
          </div>
        </div>
        <p className="border-t border-white/10 px-5 py-4 text-center text-xs tracking-wide text-white/50">© 2026 ADD.</p>
      </footer>
    </div>
  )
}
