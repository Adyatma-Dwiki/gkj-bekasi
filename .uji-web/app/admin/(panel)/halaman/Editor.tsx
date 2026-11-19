'use client'

import { FormEvent, useEffect, useState } from 'react'

const slug = ['sambutan', 'sejarah', 'visi-misi', 'pelayanan', 'kontak']

export function EditorHalaman() {
  const [aktif, setAktif] = useState('sambutan')
  const [judul, setJudul] = useState('')
  const [isi, setIsi] = useState('')
  const [pesan, setPesan] = useState('')

  async function muat(nama: string) {
    const res = await fetch(`/layanan/halaman/${nama}`)
    if (!res.ok) return
    const data = (await res.json()) as { judul: string; isi: string }
    setJudul(data.judul)
    setIsi(data.isi)
  }

  useEffect(() => {
    void muat(aktif)
  }, [aktif])

  async function simpan(event: FormEvent) {
    event.preventDefault()
    const res = await fetch(`/layanan/halaman/${aktif}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ judul, isi }),
    })
    setPesan(res.ok ? 'Halaman tersimpan.' : 'Gagal menyimpan.')
  }

  return (
    <form onSubmit={simpan} className="grid max-w-3xl gap-3">
      <h1 className="ayat text-3xl text-hijau-dalam">Halaman</h1>
      <select className={bidang} value={aktif} onChange={(e) => setAktif(e.target.value)}>
        {slug.map((nama) => <option key={nama}>{nama}</option>)}
      </select>
      <input className={bidang} value={judul} onChange={(e) => setJudul(e.target.value)} required />
      <textarea className={`${bidang} min-h-48`} value={isi} onChange={(e) => setIsi(e.target.value)} required />
      <button className="justify-self-start rounded-md bg-cokelat px-4 py-2 text-kertas">Simpan</button>
      {pesan ? <p className="text-sm">{pesan}</p> : null}
    </form>
  )
}

const bidang = 'rounded-md border border-garis bg-kartu px-3 py-2'
