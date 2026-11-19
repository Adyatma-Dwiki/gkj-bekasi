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
    <div className="grid min-h-screen bg-mori md:grid-cols-[minmax(20rem,32rem)_1fr]">
      <form onSubmit={kirim} className="flex flex-col justify-center gap-4 px-6 py-14 sm:px-10">
        <h1 className="font-judul text-4xl font-bold tracking-tight text-nila-dalam">Masuk panel</h1>
        <p className="max-w-[34ch] text-sm leading-6 text-lembut">Pakai email dan kata sandi pengurus.</p>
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
      <aside className="hidden items-end bg-nila-dalam p-10 md:flex">
        <p className="font-judul text-6xl font-bold leading-[0.9] tracking-tight text-white">
          GKJ
          <br />
          Bekasi
        </p>
      </aside>
    </div>
  )
}
