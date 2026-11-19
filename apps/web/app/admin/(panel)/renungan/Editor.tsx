'use client'

import { FormEvent, useEffect, useState } from 'react'
import { formatTanggalId, tanggalWib } from '@gkj/shared'
import { DaftarCMS, JudulHalaman, LabelBidang, LencanaStatus, kelasBidang, kelasGalat, kelasTautan, kelasTombol, sel } from '@/components/admin/ui'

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
  const [daftar, setDaftar] = useState<Renungan[] | null>(null)
  const [form, setForm] = useState<Renungan>({ ...kosong, tanggal: tanggalWib() })
  const [pesan, setPesan] = useState<{ jenis: 'ok' | 'galat'; teks: string } | null>(null)

  async function muat() {
    const res = await fetch('/layanan/renungan/kelola')
    if (res.ok) setDaftar((await res.json()) as Renungan[])
    else setPesan({ jenis: 'galat', teks: 'Daftar renungan tidak termuat. Muat ulang halaman.' })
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
    if (!res.ok) {
      setPesan({ jenis: 'galat', teks: data.pesan ?? 'Renungan belum tersimpan. Coba lagi.' })
      return
    }
    setPesan({ jenis: 'ok', teks: form.status === 'terbit' ? 'Renungan terbit.' : 'Draf renungan tersimpan.' })
    setForm({ ...kosong, tanggal: tanggalWib() })
    await muat()
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <form onSubmit={simpan} className="grid content-start gap-4">
        <JudulHalaman judul={form.id ? 'Sunting renungan' : 'Renungan baru'}>
          {form.id ? (
            <button
              type="button"
              className={kelasTautan}
              onClick={() => {
                setForm({ ...kosong, tanggal: tanggalWib() })
                setPesan(null)
              }}
            >
              Batal sunting
            </button>
          ) : null}
        </JudulHalaman>
        <LabelBidang label="Tanggal">
          <input className={kelasBidang} type="date" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} required />
        </LabelBidang>
        <LabelBidang label="Judul">
          <input className={kelasBidang} value={form.judul} onChange={(e) => setForm({ ...form, judul: e.target.value })} required />
        </LabelBidang>
        <LabelBidang label="Referensi ayat">
          <input className={kelasBidang} value={form.referensiAyat} onChange={(e) => setForm({ ...form, referensiAyat: e.target.value })} required />
        </LabelBidang>
        <LabelBidang label="Teks ayat">
          <textarea className={`${kelasBidang} min-h-24`} value={form.teksAyat} onChange={(e) => setForm({ ...form, teksAyat: e.target.value })} />
        </LabelBidang>
        <LabelBidang label="Isi renungan">
          <textarea className={`${kelasBidang} min-h-40`} value={form.isi} onChange={(e) => setForm({ ...form, isi: e.target.value })} required />
        </LabelBidang>
        <LabelBidang label="Penulis">
          <input className={kelasBidang} value={form.penulis} onChange={(e) => setForm({ ...form, penulis: e.target.value })} required />
        </LabelBidang>
        <LabelBidang label="Status">
          <select className={kelasBidang} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Renungan['status'] })}>
            <option value="draf">Draf, belum tampil</option>
            <option value="terbit">Terbit, tampil di situs</option>
          </select>
        </LabelBidang>
        <button className={`${kelasTombol} justify-self-start`}>{form.id ? 'Simpan perubahan' : form.status === 'terbit' ? 'Terbitkan renungan' : 'Simpan draf'}</button>
        <p role="status" className={`min-h-6 text-sm ${pesan?.jenis === 'galat' ? kelasGalat : 'text-cokelat'}`}>
          {pesan?.teks}
        </p>
      </form>
      <section className="grid content-start gap-3">
        <h2 className="font-judul text-xl text-nila-dalam">Semua renungan</h2>
        {daftar === null ? <p className="text-sm text-lembut">Memuat…</p> : null}
        {daftar ? (
          <DaftarCMS kolom={['Tanggal', 'Judul', 'Status', '']} jumlah={daftar.length} kosong="Belum ada renungan. Isi formulir untuk menulis yang pertama.">
            {daftar.map((item) => (
              <tr key={item.id} className={form.id === item.id ? 'bg-mori' : undefined}>
                <td className={`${sel} whitespace-nowrap tabular-nums`}>{formatTanggalId(item.tanggal)}</td>
                <td className={sel}>{item.judul}</td>
                <td className={sel}>
                  <LencanaStatus status={item.status} />
                </td>
                <td className={`${sel} text-right`}>
                  <button type="button" className={kelasTautan} onClick={() => setForm(item)}>
                    Sunting
                  </button>
                </td>
              </tr>
            ))}
          </DaftarCMS>
        ) : null}
      </section>
    </div>
  )
}
