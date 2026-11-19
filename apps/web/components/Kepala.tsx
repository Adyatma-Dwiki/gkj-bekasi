'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

const tautan = [
  ['/profil', 'Profil'],
  ['/pelayanan', 'Pelayanan'],
  ['/jadwal', 'Event gereja'],
  ['/renungan', 'Renungan'],
  ['/warta', 'Warta'],
  ['/kontak', 'Kontak'],
] as const

export function Kepala() {
  const jalur = usePathname()
  const [buka, setBuka] = useState(false)
  const [tergulir, setTergulir] = useState(false)

  useEffect(() => {
    const cek = () => setTergulir(window.scrollY > 48)
    cek()
    window.addEventListener('scroll', cek, { passive: true })
    return () => window.removeEventListener('scroll', cek)
  }, [])

  const bening = jalur === '/' && !tergulir && !buka

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-300 ${
        bening ? 'bg-transparent text-white' : 'bg-mori/95 text-tinta shadow-[inset_0_-1px_0_var(--color-garis)] backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
        <Link href="/" className="shrink-0 font-judul text-2xl font-bold tracking-tight text-current no-underline" onClick={() => setBuka(false)}>
          GKJ Bekasi
        </Link>
        <nav className={`hidden items-center gap-8 text-[14px] font-medium md:flex ${bening ? 'text-white/80' : 'text-lembut'}`} aria-label="Utama">
          {tautan.map(([href, label]) => (
            <Link key={href} href={href} className={aktif(jalur, href, bening)}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/jemaat" className="hidden min-h-11 items-center rounded-full bg-masa px-5 text-[14px] font-semibold text-masa-teks no-underline hover:brightness-110 md:inline-flex">
            Data Jemaat
          </Link>
          <button
            type="button"
            className="grid min-h-11 min-w-11 place-items-center gap-1.5 md:hidden"
            aria-expanded={buka}
            aria-label={buka ? 'Tutup menu' : 'Buka menu'}
            onClick={() => setBuka((nilai) => !nilai)}
          >
            <span className={`block h-0.5 w-5 bg-current transition ${buka ? 'translate-y-2 rotate-45' : ''}`} />
            <span className={`block h-0.5 w-5 bg-current transition ${buka ? 'opacity-0' : ''}`} />
            <span className={`block h-0.5 w-5 bg-current transition ${buka ? '-translate-y-2 -rotate-45' : ''}`} />
          </button>
        </div>
      </div>
      <nav className={`${buka ? 'grid' : 'hidden'} divide-y divide-garis border-t border-garis bg-mori px-5 md:hidden`} aria-label="Menu">
        {tautan.map(([href, label]) => (
          <Link key={href} href={href} className="flex min-h-12 items-center text-base font-medium text-tinta no-underline" onClick={() => setBuka(false)}>
            {label}
          </Link>
        ))}
        <Link href="/jemaat" className="my-3 flex min-h-12 items-center justify-center rounded-full bg-masa text-sm font-semibold text-masa-teks no-underline" onClick={() => setBuka(false)}>
          Data Jemaat
        </Link>
      </nav>
    </header>
  )
}

function aktif(jalur: string, href: string, bening: boolean) {
  const nyala = jalur === href || jalur.startsWith(`${href}/`)
  if (nyala) return `border-b-2 border-masa py-1 no-underline ${bening ? 'text-white' : 'text-tinta'}`
  return `border-b-2 border-transparent py-1 no-underline ${bening ? 'hover:text-white' : 'hover:text-tinta'}`
}
