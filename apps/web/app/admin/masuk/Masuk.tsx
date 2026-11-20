'use client'

import { FormEvent, useState } from 'react'
import { kelasBidang, kelasGalat, kelasTombol } from '@/components/admin/ui'

export function MasukAdmin() {
  const [pesan, setPesan] = useState('')

  async function kirim(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const res = await fetch('/layanan/auth/masuk', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: data.get('email'), kataSandi: data.get('kataSandi') }),
    })
    const json = (await res.json()) as { pesan?: string }
    if (!res.ok) {
      setPesan(json.pesan ?? 'Email atau kata sandi tidak sesuai.')
      return
    }
    window.location.href = '/admin'
  }

  return (
    <div className="grid min-h-screen bg-mori md:grid-cols-[minmax(20rem,34rem)_1fr]">
      <form onSubmit={kirim} className="flex flex-col justify-center gap-4 px-6 py-14 sm:px-10">
        <h1 className="font-judul text-4xl font-bold tracking-tight text-nila-dalam sm:text-5xl">Masuk panel</h1>
        <p className="max-w-[34ch] text-sm leading-6 text-lembut">Pakai email dan kata sandi yang diberikan sekretariat.</p>
        <label className="grid gap-1.5 text-sm font-semibold">
          Email
          <input className={kelasBidang} name="email" type="email" autoComplete="username" required />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          Kata sandi
          <input className={kelasBidang} name="kataSandi" type="password" autoComplete="current-password" required />
        </label>
        {pesan ? (
          <p className={kelasGalat} role="alert">
            {pesan}
          </p>
        ) : null}
        <button className={`${kelasTombol} mt-2`}>Masuk</button>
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
          Ruang kerja untuk renungan, jadwal, warta, dan data jemaat.
        </p>
      </aside>
    </div>
  )
}
