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
      setPesan(data.pesan ?? 'Nomor anggota atau kata sandi tidak sesuai.')
      return
    }
    window.location.href = '/jemaat'
  }

  return (
    <form onSubmit={kirim} className="mx-auto grid max-w-md gap-4">
      <h1 className="text-4xl font-extrabold text-tinta">Jemaat GKJ Bekasi</h1>
      <label className="grid gap-1 text-sm">
        Nomor anggota
        <input className="rounded-md border border-garis bg-kartu px-3 py-2 text-base" value={nomorAnggota} onChange={(e) => setNomor(e.target.value)} autoComplete="username" required />
      </label>
      <label className="grid gap-1 text-sm">
        Kata sandi
        <input className="rounded-md border border-garis bg-kartu px-3 py-2 text-base" value={tanggalLahir} onChange={(e) => setTanggal(e.target.value)} type="password" autoComplete="current-password" required />
      </label>
      {pesan ? <p className="text-sm text-red-800">{pesan}</p> : null}
      <button className="rounded-md bg-masa px-4 py-3 font-semibold text-masa-teks" type="submit">Masuk</button>
    </form>
  )
}
