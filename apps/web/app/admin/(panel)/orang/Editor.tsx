'use client'

import { FormEvent, useEffect, useState } from 'react'

type Pengguna = { id: string; nama: string; email: string; peran: string }
type Anggota = {
  id: string
  nomorAnggota: string
  namaLengkap: string
  kepalaKeluarga: string | null
  keluargaDikepalai: null | { anggota: Array<{ namaLengkap: string; nomorDitaut: string | null; status: string }> }
}

export function DaftarJemaat() {
  const [daftar, setDaftar] = useState<Anggota[]>([])
  const [nomor, setNomor] = useState('')
  const [lahir, setLahir] = useState('')
  const [pesan, setPesan] = useState('')

  async function muat() {
    const res = await fetch('/layanan/jemaat')
    if (res.ok) setDaftar((await res.json()) as Anggota[])
  }

  useEffect(() => {
    void muat()
  }, [])

  async function tambah(event: FormEvent) {
    event.preventDefault()
    const res = await fetch('/layanan/jemaat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ nomorAnggota: nomor, tanggalLahir: lahir }),
    })
    const data = (await res.json()) as { pesan?: string }
    setPesan(res.ok ? 'Nomor tercatat.' : data.pesan ?? 'Gagal mencatat.')
    if (res.ok) {
      setNomor('')
      setLahir('')
      await muat()
    }
  }

  return (
    <div className="grid gap-4">
      <h1 className="ayat text-3xl text-hijau-dalam">Jemaat</h1>
      <form onSubmit={tambah} className="flex flex-wrap gap-2">
        <input className={bidang} placeholder="Nomor anggota" value={nomor} onChange={(e) => setNomor(e.target.value)} required />
        <input className={bidang} type="password" autoComplete="new-password" placeholder="Tanggal lahir DDMMYYYY" value={lahir} onChange={(e) => setLahir(e.target.value)} required />
        <p className="w-full text-sm text-lembut">Sandi jemaat adalah DDMMYY dari tanggal itu. Tanggal tidak ditampilkan lagi setelah disimpan.</p>
        <button className="rounded-md bg-cokelat px-3 py-2 text-kertas">Catat</button>
      </form>
      {pesan ? <p className="text-sm">{pesan}</p> : null}
      <ul className="grid gap-2 text-sm">
        {daftar.map((item) => (
          <li key={item.id}>
            {item.nomorAnggota} · {item.namaLengkap || 'Belum mengisi'}
            {item.kepalaKeluarga === 'ya' ? ' · kepala keluarga' : ''}
            {item.keluargaDikepalai ? ` · ${item.keluargaDikepalai.anggota.map((anak) => anak.namaLengkap || anak.nomorDitaut || anak.status).join(', ')}` : ''}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function DaftarPengguna() {
  const [daftar, setDaftar] = useState<Pengguna[]>([])
  const [pesan, setPesan] = useState('')

  useEffect(() => {
    void fetch('/layanan/pengguna').then(async (res) => {
      if (res.ok) setDaftar((await res.json()) as Pengguna[])
    })
  }, [])

  async function tambah(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const res = await fetch('/layanan/pengguna', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        nama: data.get('nama'),
        email: data.get('email'),
        kataSandi: data.get('kataSandi'),
        peran: data.get('peran'),
      }),
    })
    const json = (await res.json()) as { pesan?: string }
    setPesan(res.ok ? 'Pengguna ditambahkan.' : json.pesan ?? 'Gagal.')
    if (res.ok) {
      event.currentTarget.reset()
      const ulang = await fetch('/layanan/pengguna')
      if (ulang.ok) setDaftar((await ulang.json()) as Pengguna[])
    }
  }

  return (
    <div className="grid gap-4">
      <h1 className="ayat text-3xl text-hijau-dalam">Pengguna</h1>
      <form onSubmit={tambah} className="grid max-w-md gap-2">
        <input className={bidang} name="nama" placeholder="Nama" required />
        <input className={bidang} name="email" type="email" placeholder="Email" required />
        <input className={bidang} name="kataSandi" type="password" placeholder="Kata sandi, minimal 8" required />
        <select className={bidang} name="peran"><option value="editor">Editor</option><option value="admin">Admin</option></select>
        <button className="justify-self-start rounded-md bg-cokelat px-3 py-2 text-kertas">Tambah</button>
      </form>
      {pesan ? <p className="text-sm">{pesan}</p> : null}
      <ul>{daftar.map((item) => <li key={item.id}>{item.nama} · {item.email} · {item.peran}</li>)}</ul>
    </div>
  )
}

const bidang = 'rounded-md border border-garis bg-kartu px-3 py-2'
