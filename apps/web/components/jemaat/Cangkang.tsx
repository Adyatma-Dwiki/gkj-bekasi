'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { kelompokNav, type TautanJemaat } from './nav'

function aktif(jalur: string, href: string) {
  if (href === '/jemaat') return jalur === '/jemaat'
  return jalur === href || jalur.startsWith(`${href}/`)
}

function Sisi({
  jalur,
  tautan,
  onPilih,
}: {
  jalur: string
  tautan: TautanJemaat[]
  onPilih: () => void
}) {
  const bagian = kelompokNav(tautan)
  return (
    <nav aria-label="Data jemaat" className="flex h-full flex-col bg-nila-dalam text-white">
      <div className="px-5 pb-6 pt-6">
        <p className="font-judul text-2xl font-bold leading-none tracking-tight">GKJ Bekasi</p>
        <p className="mt-2 text-sm text-white/65">Data jemaat</p>
      </div>
      <div className="grid content-start gap-5 overflow-y-auto px-3 pb-8">
        {bagian.map((grup) => (
          <div key={grup.kelompok}>
            <p className="px-3 pb-1.5 text-[0.7rem] font-semibold tracking-wide text-white/45">{grup.label}</p>
            <ul className="grid content-start gap-0.5">
              {grup.item.map((item) => {
                const nyala = aktif(jalur, item.href)
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onPilih}
                      aria-current={nyala ? 'page' : undefined}
                      className={`block border-l-[3px] px-3 py-2.5 text-sm no-underline transition-colors ${
                        nyala
                          ? 'border-emas bg-white/10 font-semibold text-white'
                          : 'border-transparent text-white/75 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-auto border-t border-white/10 px-5 py-4">
        <Link href="/" className="text-sm text-white/60 no-underline hover:text-white">
          Kembali ke situs
        </Link>
      </div>
    </nav>
  )
}

export function CangkangJemaat({
  nama,
  nomor,
  tautan,
  keluar,
  children,
}: {
  nama: string
  nomor: string
  tautan: TautanJemaat[]
  keluar: ReactNode
  children: ReactNode
}) {
  const jalur = usePathname()
  const [buka, setBuka] = useState(false)

  useEffect(() => {
    if (!buka) return
    function tutup(event: KeyboardEvent) {
      if (event.key === 'Escape') setBuka(false)
    }
    window.addEventListener('keydown', tutup)
    return () => window.removeEventListener('keydown', tutup)
  }, [buka])

  useEffect(() => {
    setBuka(false)
  }, [jalur])

  return (
    <div className="panel-cms min-h-screen bg-mori text-tinta md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="hidden md:sticky md:top-0 md:block md:h-screen">
        <Sisi jalur={jalur} tautan={tautan} onPilih={() => setBuka(false)} />
      </aside>
      {buka ? (
        <div className="fixed inset-0 z-40 md:hidden">
          <button type="button" className="absolute inset-0 bg-nila-dalam/70" aria-label="Tutup menu" onClick={() => setBuka(false)} />
          <aside className="relative h-full w-60 shadow-none">
            <Sisi jalur={jalur} tautan={tautan} onPilih={() => setBuka(false)} />
          </aside>
        </div>
      ) : null}
      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-4 border-b border-garis bg-kartu/95 px-4 py-3 backdrop-blur-sm sm:px-6">
          <button type="button" className="text-sm font-semibold text-nila md:hidden" onClick={() => setBuka(true)} aria-expanded={buka}>
            Menu
          </button>
          <p className="ml-auto text-sm text-tinta">
            {nama || 'Jemaat'}
            <span className="ml-2 text-lembut">{nomor}</span>
          </p>
          {keluar}
        </header>
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6">{children}</main>
      </div>
    </div>
  )
}
