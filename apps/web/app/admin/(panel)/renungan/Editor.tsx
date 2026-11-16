'use client'

import { FormEvent, useEffect, useState } from 'react'
import { tanggalWib } from '@gkj/shared'

type Renungan = {
  id: string
  tanggal: string
  judul: string
  referensiAyat: string
  teksAyat: string
  isi: string
  penulis: string
  status: 'draf' | 'terbit'
}

const kosong = {
  id: '',
  tanggal: '',
  judul: '',
  referensiAyat: '',
  teksAyat: '',
  isi: '',
  penulis: '',
  status: 'draf' as const,
}

export function EditorRenungan() {
  const [daftar, setDaftar] = useState<Renungan[]>([])
  const [form, setForm] = useState<Renungan>({ ...kosong, tanggal: tanggalWib() })
  const [pesan, setPesan] = useState('')

  async function muat() {
    const res = await fetch('/layanan/renungan/kelola')
    if (res.ok) setDaftar((await res.json()) as Renungan[])
  }

  useEffect(() => {
    void muat()
  }, [])

  async function simpan(event: FormEvent) {
    event.preventDefault()
    const { id, ...isi } = form
    const res = await fetch(id ? `/layanan/renungan/${id}` : '/layanan/renungan', {
      method: id ? 'PATCH' : 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(isi),
    })
    const data = (await res.json()) as { pesan?: string }
    setPesan(res.ok ? 'Renungan tersimpan.' : data.pesan ?? 'Gagal menyimpan.')
    if (res.ok) {
      setForm({ ...kosong, tanggal: tanggalWib() })
      await muat()
    }
  }

  return (
    <div className="grid gap-6">
      <h1 className="ayat text-3xl text-hijau-dalam">Renungan</h1>
      <form onSubmit={simpan} className="grid gap-3">
        <input className={bidang} type="date" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} required />
        <input className={bidang} placeholder="Judul" value={form.judul} onChange={(e) => setForm({ ...form, judul: e.target.value })} required />
        <input className={bidang} placeholder="Referensi ayat" value={form.referensiAyat} onChange={(e) => setForm({ ...form, referensiAyat: e.target.value })} required />
        <textarea className={bidang} placeholder="Teks ayat" value={form.teksAyat} onChange={(e) => setForm({ ...form, teksAyat: e.target.value })} />
        <textarea className={`${bidang} min-h-32`} placeholder="Isi renungan" value={form.isi} onChange={(e) => setForm({ ...form, isi: e.target.value })} required />
        <input className={bidang} placeholder="Penulis" value={form.penulis} onChange={(e) => setForm({ ...form, penulis: e.target.value })} required />
        <select className={bidang} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as 'draf' | 'terbit' })}>
          <option value="draf">Draf</option>
          <option value="terbit">Terbit</option>
        </select>
        <button className="justify-self-start rounded-md bg-cokelat px-4 py-2 text-kertas">{form.id ? 'Perbarui' : 'Simpan'}</button>
        {pesan ? <p className="text-sm">{pesan}</p> : null}
      </form>
      <ul className="grid gap-2">
        {daftar.map((item) => (
          <li key={item.id}>
            <button type="button" className="text-left" onClick={() => setForm(item)}>
              {item.tanggal} · {item.judul} · {item.status}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

const bidang = 'rounded-md border border-garis bg-kartu px-3 py-2'
