'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const tab = [
  ['/', 'Beranda'],
  ['/jadwal', 'Event gereja'],
  ['/renungan', 'Renungan'],
  ['/jemaat', 'Jemaat'],
  ['/kontak', 'Kontak'],
] as const

export function Bawah() {
  const jalur = usePathname()
  if (jalur.startsWith('/admin')) return null

  return (
    <nav aria-label="Pintasan" className="fixed inset-x-0 bottom-0 z-40 border-t border-garis bg-mori/95 backdrop-blur-md md:hidden">
      <div className="grid h-14 grid-cols-5 items-center pb-[env(safe-area-inset-bottom)]">
        {tab.map(([href, label]) => {
          const nyala = href === '/' ? jalur === '/' : jalur === href || jalur.startsWith(`${href}/`)
          return (
            <Link key={href} href={href} className={`flex min-h-11 flex-col items-center justify-center px-1 text-center text-[11px] font-medium leading-tight no-underline ${nyala ? 'font-bold text-masa-tinta' : 'text-lembut'}`}>
              {label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
