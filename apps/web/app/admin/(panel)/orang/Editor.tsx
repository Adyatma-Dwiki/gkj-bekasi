'use client'

import { FormEvent, useEffect, useState } from 'react'
import { DaftarCMS, JudulHalaman, LabelBidang, kelasBidang, kelasGalat, kelasTombol, sel } from '@/components/admin/ui'

type Pengguna = { id: string; nama: string; email: string; peran: string }

export function DaftarPengguna() {
  const [daftar, setDaftar] = useState<Pengguna[] | null>(null)
  const [pesan, setPesan] = useState<{ jenis: 'ok' | 'galat'; teks: string } | null>(null)

  async function muat() {
    const res = await fetch('/layanan/pengguna')
    if (res.ok) setDaftar((await res.json()) as Pengguna[])
    else setPesan({ jenis: 'galat', teks: 'Daftar pengguna tidak termuat. Muat ulang halaman.' })
  }

  useEffect(() => {
    void muat()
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
    if (!res.ok) {
      setPesan({ jenis: 'galat', teks: json.pesan ?? 'Pengguna belum ditambahkan. Coba lagi.' })
      return
    }
    setPesan({ jenis: 'ok', teks: 'Pengguna ditambahkan.' })
    event.currentTarget.reset()
    await muat()
  }

  return (
    <div className="grid gap-8">
      <JudulHalaman judul="Pengguna" />
      <form onSubmit={tambah} className="grid max-w-xl gap-4 border border-garis bg-kartu p-4">
        <LabelBidang label="Nama">
          <input className={kelasBidang} name="nama" required />
        </LabelBidang>
        <LabelBidang label="Email">
          <input className={kelasBidang} name="email" type="email" autoComplete="off" required />
        </LabelBidang>
        <LabelBidang label="Kata sandi" petunjuk="Minimal 8 karakter.">
          <input className={kelasBidang} name="kataSandi" type="password" autoComplete="new-password" required />
        </LabelBidang>
        <LabelBidang label="Peran">
          <select className={kelasBidang} name="peran" defaultValue="editor">
            <option value="editor">Editor</option>
            <option value="admin">Admin</option>
          </select>
        </LabelBidang>
        <button className={`${kelasTombol} justify-self-start`}>Tambah pengguna</button>
        <p role="status" className={`min-h-6 text-sm ${pesan?.jenis === 'galat' ? kelasGalat : 'text-cokelat'}`}>
          {pesan?.teks}
        </p>
      </form>
      {daftar === null ? <p className="text-sm text-lembut">Memuat…</p> : null}
      {daftar ? (
        <DaftarCMS kolom={['Nama', 'Email', 'Peran']} jumlah={daftar.length} kosong="Belum ada pengguna lain.">
          {daftar.map((item) => (
            <tr key={item.id}>
              <td className={sel}>{item.nama}</td>
              <td className={sel}>{item.email}</td>
              <td className={sel}>{item.peran === 'admin' ? 'Admin' : 'Editor'}</td>
            </tr>
          ))}
        </DaftarCMS>
      ) : null}
    </div>
  )
}
