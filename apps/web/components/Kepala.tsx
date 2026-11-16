'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

const tautan = [
  ['/', 'Beranda'],
  ['/profil', 'Profil'],
  ['/pelayanan', 'Pelayanan'],
  ['/jadwal', 'Ibadah'],
  ['/renungan', 'Renungan'],
  ['/kontak', 'Kontak'],
  ['/jemaat', 'Data Jemaat'],
] as const

export function Kepala() {
  const jalur = usePathname()
  const beranda = jalur === '/'
  const [buka, setBuka] = useState(false)
  const [turun, setTurun] = useState(false)

  useEffect(() => {
    const ukur = () => setTurun(window.scrollY > 24)
    ukur()
    window.addEventListener('scroll', ukur, { passive: true })
    return () => window.removeEventListener('scroll', ukur)
  }, [])

  const transparan = beranda && !buka && !turun

  return (
    <header className={`${beranda ? 'fixed' : 'sticky'} ${transparan ? 'bg-transparent' : 'bg-black'} inset-x-0 top-0 z-30 text-white`}>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link href="/" className="no-underline" onClick={() => setBuka(false)}>
          <span className="text-2xl font-semibold tracking-tight">GKJ</span>
          <span className="ml-2 text-xs tracking-[0.28em] text-white/80">BEKASI</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm md:flex">
          {tautan.map(([href, label]) => (
            <Link key={href} href={href} className={aktif(jalur, href)}>
              {label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          className="grid gap-1.5 md:hidden"
          aria-expanded={buka}
          aria-label={buka ? 'Tutup menu' : 'Buka menu'}
          onClick={() => setBuka((nilai) => !nilai)}
        >
          <span className={`block h-0.5 w-6 bg-white transition ${buka ? 'translate-y-2 rotate-45' : ''}`} />
          <span className={`block h-0.5 w-6 bg-white transition ${buka ? 'opacity-0' : ''}`} />
          <span className={`block h-0.5 w-6 bg-white transition ${buka ? '-translate-y-2 -rotate-45' : ''}`} />
        </button>
      </div>
      <nav className={`${buka ? 'grid' : 'hidden'} gap-1 border-t border-white/10 bg-black px-5 py-3 md:hidden`}>
        {tautan.map(([href, label]) => (
          <Link key={href} href={href} className="py-2 text-base no-underline" onClick={() => setBuka(false)}>
            {label}
          </Link>
        ))}
      </nav>
    </header>
  )
}

function aktif(jalur: string, href: string) {
  const nyala = href === '/' ? jalur === '/' : jalur === href || jalur.startsWith(`${href}/`)
  return nyala ? 'text-white no-underline' : 'text-white/70 no-underline hover:text-white'
}
