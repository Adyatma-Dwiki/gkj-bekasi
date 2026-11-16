'use client'

import { FormEvent, useState } from 'react'

export function Masuk() {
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
      setPesan(data.pesan ?? 'Nomor anggota atau tanggal lahir tidak sesuai.')
      return
    }
    window.location.href = '/jemaat'
  }

  return (
    <form onSubmit={kirim} className="mx-auto grid max-w-md gap-4">
      <h1 className="ayat text-4xl text-hijau-dalam">Data jemaat</h1>
      <p>Masuk dengan nomor anggota dan tanggal lahir enam digit, DDMMYY.</p>
      <label className="grid gap-1 text-sm">
        Nomor anggota
        <input className="rounded-md border border-garis bg-kartu px-3 py-2 text-base" value={nomorAnggota} onChange={(e) => setNomor(e.target.value)} autoComplete="username" required />
      </label>
      <label className="grid gap-1 text-sm">
        Tanggal lahir
        <input className="rounded-md border border-garis bg-kartu px-3 py-2 text-base" value={tanggalLahir} onChange={(e) => setTanggal(e.target.value)} type="password" inputMode="numeric" autoComplete="current-password" placeholder="DDMMYY" required />
      </label>
      {pesan ? <p className="text-sm text-red-800">{pesan}</p> : null}
      <button className="rounded-md bg-cokelat px-4 py-3 text-kertas" type="submit">Masuk</button>
    </form>
  )
}
