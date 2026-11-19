'use client'

import { FormEvent, useEffect, useState } from 'react'
import { JudulHalaman, LabelBidang, kelasBidang, kelasGalat, kelasTombol } from '@/components/admin/ui'

const halaman = [
  { slug: 'sambutan', label: 'Sambutan' },
  { slug: 'sejarah', label: 'Sejarah' },
  { slug: 'visi-misi', label: 'Visi dan misi' },
  { slug: 'pelayanan', label: 'Pelayanan' },
  { slug: 'kontak', label: 'Kontak' },
]

export function EditorHalaman() {
  const [aktif, setAktif] = useState('sambutan')
  const [judul, setJudul] = useState('')
  const [isi, setIsi] = useState('')
  const [pesan, setPesan] = useState<{ jenis: 'ok' | 'galat'; teks: string } | null>(null)

  async function muat(nama: string) {
    const res = await fetch(`/layanan/halaman/${nama}`)
    if (!res.ok) {
      setPesan({ jenis: 'galat', teks: 'Halaman tidak termuat. Muat ulang.' })
      return
    }
    const data = (await res.json()) as { judul: string; isi: string }
    setJudul(data.judul)
    setIsi(data.isi)
    setPesan(null)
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
    setPesan(res.ok ? { jenis: 'ok', teks: 'Halaman tersimpan.' } : { jenis: 'galat', teks: 'Halaman belum tersimpan. Coba lagi.' })
  }

  const nama = halaman.find((item) => item.slug === aktif)?.label ?? 'Halaman'

  return (
    <div className="grid gap-8 lg:grid-cols-[14rem_minmax(0,1fr)]">
      <nav aria-label="Halaman situs" className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
        {halaman.map((item) => {
          const nyala = item.slug === aktif
          return (
            <button
              key={item.slug}
              type="button"
              aria-current={nyala ? 'page' : undefined}
              onClick={() => setAktif(item.slug)}
              className={`whitespace-nowrap border-b-2 px-1 py-2 text-left text-sm lg:border-b-0 lg:border-l-[3px] lg:px-3 ${
                nyala ? 'border-cokelat font-semibold text-nila-dalam' : 'border-transparent text-lembut'
              }`}
            >
              {item.label}
            </button>
          )
        })}
      </nav>
      <form onSubmit={simpan} className="grid max-w-3xl content-start gap-4">
        <JudulHalaman judul={nama} />
        <LabelBidang label="Judul">
          <input className={kelasBidang} value={judul} onChange={(e) => setJudul(e.target.value)} required />
        </LabelBidang>
        <LabelBidang label="Isi">
          <textarea className={`${kelasBidang} min-h-64`} value={isi} onChange={(e) => setIsi(e.target.value)} required />
        </LabelBidang>
        <button className={`${kelasTombol} justify-self-start`}>Simpan halaman</button>
        <p role="status" className={`min-h-6 text-sm ${pesan?.jenis === 'galat' ? kelasGalat : 'text-cokelat'}`}>
          {pesan?.teks}
        </p>
      </form>
    </div>
  )
}
