'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'
import type { Foto } from '@/lib/foto'

const JEDA = 5000

export function Geser({
  foto,
  priority = false,
  kelasTitik = 'bottom-4',
}: {
  foto: readonly Foto[]
  priority?: boolean
  kelasTitik?: string
}) {
  const [indeks, setIndeks] = useState(0)
  const jumlah = foto.length

  useEffect(() => {
    if (jumlah < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let timer: number | undefined
    const mulai = () => {
      window.clearTimeout(timer)
      if (!document.hidden) timer = window.setTimeout(() => setIndeks((i) => (i + 1) % jumlah), JEDA)
    }
    mulai()
    document.addEventListener('visibilitychange', mulai)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', mulai)
    }
  }, [indeks, jumlah])

  return (
    <div className="absolute inset-0">
      {foto.map((item, i) => (
        <Image
          key={item.src}
          src={item.src}
          alt={item.alt}
          fill
          priority={priority && i === 0}
          aria-hidden={i !== indeks}
          className={`object-cover transition-opacity duration-700 ${i === indeks ? 'opacity-100' : 'opacity-0'}`}
          sizes="100vw"
        />
      ))}
      {jumlah > 1 ? (
        <div className={`absolute inset-x-0 z-20 flex justify-center gap-1 ${kelasTitik}`}>
          {foto.map((item, i) => (
            <button
              key={item.src}
              type="button"
              onClick={() => setIndeks(i)}
              aria-label={`${item.alt} (foto ${i + 1} dari ${jumlah})`}
              aria-current={i === indeks ? 'true' : undefined}
              className="p-2"
            >
              <span
                className={`block h-2 rounded-full transition-all duration-300 ${i === indeks ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'}`}
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
