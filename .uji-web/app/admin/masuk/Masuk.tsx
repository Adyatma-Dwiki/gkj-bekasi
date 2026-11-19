'use client'

import { FormEvent, useState } from 'react'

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
    <form onSubmit={kirim} className="mx-auto grid max-w-md gap-3">
      <h1 className="ayat text-4xl text-hijau-dalam">Panel pengurus</h1>
      <input className="rounded-md border border-garis bg-kartu px-3 py-2" name="email" type="email" placeholder="Email" required />
      <input className="rounded-md border border-garis bg-kartu px-3 py-2" name="kataSandi" type="password" placeholder="Kata sandi" required />
      {pesan ? <p className="text-sm text-red-800">{pesan}</p> : null}
      <button className="rounded-md bg-cokelat px-4 py-3 text-kertas">Masuk</button>
    </form>
  )
}
