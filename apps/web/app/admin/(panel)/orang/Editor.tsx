'use client'

import { FormEvent, useEffect, useState } from 'react'
import { DaftarCMS, JudulHalaman, LabelBidang, kelasBidang, kelasGalat, kelasTombol, sel } from '@/components/admin/ui'

type Pengguna = { id: string; nama: string; email: string; peran: string }
type Anggota = {
  id: string
  nomorAnggota: string
  namaLengkap: string
  kepalaKeluarga: string | null
  keluargaDikepalai: null | { anggota: Array<{ namaLengkap: string; nomorDitaut: string | null; status: string }> }
}

export function DaftarJemaat() {
  const [daftar, setDaftar] = useState<Anggota[] | null>(null)
  const [nomor, setNomor] = useState('')
  const [lahir, setLahir] = useState('')
  const [pesan, setPesan] = useState<{ jenis: 'ok' | 'galat'; teks: string } | null>(null)

  async function muat() {
    const res = await fetch('/layanan/jemaat')
    if (res.ok) setDaftar((await res.json()) as Anggota[])
    else setPesan({ jenis: 'galat', teks: 'Daftar jemaat tidak termuat. Muat ulang halaman.' })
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
    if (!res.ok) {
      setPesan({ jenis: 'galat', teks: data.pesan ?? 'Nomor belum tercatat. Coba lagi.' })
      return
    }
    setPesan({ jenis: 'ok', teks: 'Nomor anggota tercatat.' })
    setNomor('')
    setLahir('')
    await muat()
  }

  return (
    <div className="grid gap-8">
      <JudulHalaman judul="Jemaat" />
      <form onSubmit={tambah} className="grid max-w-xl gap-4 border border-garis bg-kartu p-4">
        <LabelBidang label="Nomor anggota">
          <input className={kelasBidang} value={nomor} onChange={(e) => setNomor(e.target.value)} required />
        </LabelBidang>
        <LabelBidang label="Tanggal lahir" petunjuk="Ditulis DDMMYYYY. Sandi jemaat adalah DDMMYY dari tanggal itu, dan tanggal tidak ditampilkan lagi setelah disimpan.">
          <input className={kelasBidang} type="password" autoComplete="new-password" value={lahir} onChange={(e) => setLahir(e.target.value)} required />
        </LabelBidang>
        <button className={`${kelasTombol} justify-self-start`}>Catat nomor</button>
        <p role="status" className={`min-h-6 text-sm ${pesan?.jenis === 'galat' ? kelasGalat : 'text-cokelat'}`}>
          {pesan?.teks}
        </p>
      </form>
      {daftar === null ? <p className="text-sm text-lembut">Memuat…</p> : null}
      {daftar ? (
        <DaftarCMS kolom={['Nomor', 'Nama', 'Peran keluarga']} jumlah={daftar.length} kosong="Belum ada nomor anggota. Catat yang pertama di formulir di atas.">
          {daftar.map((item) => {
            const keluarga = item.keluargaDikepalai?.anggota.map((anak) => anak.namaLengkap || anak.nomorDitaut || anak.status).join(', ')
            return (
              <tr key={item.id}>
                <td className={`${sel} tabular-nums`}>{item.nomorAnggota}</td>
                <td className={sel}>{item.namaLengkap || 'Belum mengisi'}</td>
                <td className={sel}>
                  {item.kepalaKeluarga === 'ya' ? 'Kepala keluarga' : 'Anggota'}
                  {keluarga ? `. ${keluarga}` : ''}
                </td>
              </tr>
            )
          })}
        </DaftarCMS>
      ) : null}
    </div>
  )
}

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
