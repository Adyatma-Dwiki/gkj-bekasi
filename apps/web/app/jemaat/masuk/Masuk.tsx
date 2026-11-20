'use client'

import Link from 'next/link'
import { FormEvent, useState } from 'react'
import { kelasBidang, kelasGalat, kelasTombol } from '@/components/admin/ui'

export function MasukJemaat() {
  const [nomorAnggota, setNomor] = useState('')
  const [tanggalLahir, setTanggal] = useState('')
  const [pesan, setPesan] = useState('')

  async function kirim(event: FormEvent) {
    event.preventDefault()
    setPesan('')
    const res = await fetch('/layanan/jemaat/masuk', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ nomorAnggota, tanggalLahir }),
    })
    const data = (await res.json()) as { pesan?: string }
    if (!res.ok) {
      setPesan(data.pesan ?? 'Nomor anggota atau kata sandi tidak sesuai.')
      return
    }
    window.location.href = '/jemaat'
  }

  return (
    <div className="grid min-h-screen bg-mori md:grid-cols-[minmax(20rem,34rem)_1fr]">
      <form onSubmit={kirim} className="flex flex-col justify-center gap-4 px-6 py-14 sm:px-10">
        <h1 className="font-judul text-4xl font-bold tracking-tight text-nila-dalam sm:text-5xl">Masuk data jemaat</h1>
        <p className="max-w-[34ch] text-sm leading-6 text-lembut">
          Pakai nomor anggota dan kata sandi tanggal lahir yang diberikan sekretariat.
        </p>
        <label className="grid gap-1.5 text-sm font-semibold">
          Nomor anggota
          <input
            className={kelasBidang}
            value={nomorAnggota}
            onChange={(e) => setNomor(e.target.value)}
            autoComplete="username"
            required
          />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          Kata sandi
          <input
            className={kelasBidang}
            value={tanggalLahir}
            onChange={(e) => setTanggal(e.target.value)}
            type="password"
            autoComplete="current-password"
            required
          />
        </label>
        {pesan ? (
          <p className={kelasGalat} role="alert">
            {pesan}
          </p>
        ) : null}
        <button className={`${kelasTombol} mt-2`} type="submit">
          Masuk
        </button>
        <Link href="/" className="mt-2 text-sm text-lembut no-underline hover:text-tinta">
          Kembali ke situs
        </Link>
      </form>
      <aside className="relative hidden overflow-hidden bg-nila-dalam md:flex md:flex-col md:justify-end md:p-12">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              'radial-gradient(ellipse 80% 50% at 20% 100%, #8d6a3b55, transparent), linear-gradient(160deg, #161e33 0%, #1f2a44 55%, #141413 100%)',
          }}
          aria-hidden
        />
        <p className="masuk-merek relative font-judul text-6xl font-bold leading-[0.9] tracking-tight text-white lg:text-7xl">
          GKJ
          <br />
          Bekasi
        </p>
        <p className="relative mt-6 max-w-[28ch] text-sm leading-6 text-white/70">
          Ruang terpisah untuk mengisi identitas dan keluarga jemaat.
        </p>
      </aside>
    </div>
  )
}
