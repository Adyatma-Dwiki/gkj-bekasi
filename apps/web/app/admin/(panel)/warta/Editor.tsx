'use client'

import { DragEvent, FormEvent, useEffect, useRef, useState } from 'react'
import { formatTanggalId, hariDariIso, tanggalWib } from '@gkj/shared'
import { BATAS_BERKAS, ukuranBerkas, urlPdf } from '@/lib/warta'

type Warta = {
  id: string
  tanggal: string
  tema: string
  bacaan: string
  pokok: string
  status: 'draf' | 'terbit'
  ukuran: number
}

type Isian = Omit<Warta, 'ukuran'>

function mingguBerikut() {
  const hariIni = tanggalWib()
  const [tahun, bulan, hari] = hariIni.split('-').map(Number)
  const selisih = (7 - hariDariIso(hariIni)) % 7
  return new Date(Date.UTC(tahun, bulan - 1, hari + selisih)).toISOString().slice(0, 10)
}

function kosong(): Isian {
  return { id: '', tanggal: mingguBerikut(), tema: '', bacaan: '', pokok: '', status: 'terbit' }
}

function periksaBerkas(berkas: File): string | null {
  const pdf = berkas.type === 'application/pdf' || berkas.name.toLowerCase().endsWith('.pdf')
  if (!pdf) return `${berkas.name} bukan PDF. Pilih berkas berakhiran .pdf.`
  if (berkas.size > BATAS_BERKAS) return `${berkas.name} berukuran ${ukuranBerkas(berkas.size)}. Batasnya 10 MB.`
  if (berkas.size === 0) return `${berkas.name} kosong.`
  return null
}

function kirim(url: string, metode: 'POST' | 'PATCH', data: FormData, kemajuan: (persen: number) => void) {
  return new Promise<{ ok: boolean; pesan?: string }>((selesai) => {
    const xhr = new XMLHttpRequest()
    xhr.open(metode, url)
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) kemajuan(Math.round((e.loaded / e.total) * 100))
    }
    xhr.onload = () => {
      let pesan: string | undefined
      try {
        pesan = (JSON.parse(xhr.responseText) as { pesan?: string }).pesan
      } catch {
        pesan = undefined
      }
      selesai({ ok: xhr.status >= 200 && xhr.status < 300, pesan })
    }
    xhr.onerror = () => selesai({ ok: false, pesan: 'Koneksi terputus. Periksa internet lalu simpan lagi.' })
    xhr.send(data)
  })
}

export function EditorWarta() {
  const [daftar, setDaftar] = useState<Warta[] | null>(null)
  const [form, setForm] = useState<Isian>(kosong)
  const [berkas, setBerkas] = useState<File | null>(null)
  const [seret, setSeret] = useState(false)
  const [kemajuan, setKemajuan] = useState<number | null>(null)
  const [pesan, setPesan] = useState<{ jenis: 'ok' | 'galat'; teks: string } | null>(null)
  const [hapus, setHapus] = useState<string | null>(null)
  const masukan = useRef<HTMLInputElement>(null)
  const judulForm = useRef<HTMLHeadingElement>(null)

  const lama = form.id ? daftar?.find((item) => item.id === form.id) : undefined
  const sibuk = kemajuan !== null

  async function muat() {
    const res = await fetch('/layanan/warta/kelola')
    if (res.ok) setDaftar((await res.json()) as Warta[])
    else setPesan({ jenis: 'galat', teks: 'Daftar warta tidak termuat. Muat ulang halaman.' })
  }

  useEffect(() => {
    void muat()
  }, [])

  function pilih(file: File | undefined) {
    if (!file) return
    const galat = periksaBerkas(file)
    if (galat) {
      setPesan({ jenis: 'galat', teks: galat })
      return
    }
    setPesan(null)
    setBerkas(file)
  }

  function jatuh(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault()
    setSeret(false)
    pilih(e.dataTransfer.files[0])
  }

  function mulaiBaru() {
    setForm(kosong())
    setBerkas(null)
    setPesan(null)
    if (masukan.current) masukan.current.value = ''
  }

  function sunting(item: Warta) {
    setForm({ id: item.id, tanggal: item.tanggal, tema: item.tema, bacaan: item.bacaan, pokok: item.pokok, status: item.status })
    setBerkas(null)
    setPesan(null)
    setHapus(null)
    if (masukan.current) masukan.current.value = ''
    judulForm.current?.scrollIntoView({ block: 'start' })
    judulForm.current?.focus()
  }

  async function simpan(e: FormEvent) {
    e.preventDefault()
    if (form.status === 'terbit' && !berkas && !lama?.ukuran) {
      setPesan({ jenis: 'galat', teks: 'Unggah PDF warta dulu, atau simpan sebagai draf.' })
      return
    }
    const data = new FormData()
    data.set('tanggal', form.tanggal)
    data.set('tema', form.tema)
    data.set('bacaan', form.bacaan)
    data.set('pokok', form.pokok)
    data.set('status', form.status)
    if (berkas) data.set('berkas', berkas)
    setPesan(null)
    setKemajuan(0)
    const hasil = await kirim(form.id ? `/layanan/warta/${form.id}` : '/layanan/warta', form.id ? 'PATCH' : 'POST', data, setKemajuan)
    setKemajuan(null)
    if (!hasil.ok) {
      setPesan({ jenis: 'galat', teks: hasil.pesan ?? 'Warta belum tersimpan. Coba lagi.' })
      return
    }
    setPesan({ jenis: 'ok', teks: form.status === 'terbit' ? `Warta ${formatTanggalId(form.tanggal)} terbit.` : 'Draf warta tersimpan.' })
    setForm(kosong())
    setBerkas(null)
    if (masukan.current) masukan.current.value = ''
    await muat()
  }

  async function hapusWarta(item: Warta) {
    const res = await fetch(`/layanan/warta/${item.id}`, { method: 'DELETE' })
    setHapus(null)
    if (!res.ok) {
      setPesan({ jenis: 'galat', teks: 'Warta belum terhapus. Coba lagi.' })
      return
    }
    if (form.id === item.id) mulaiBaru()
    setPesan({ jenis: 'ok', teks: `Warta ${formatTanggalId(item.tanggal)} dihapus.` })
    await muat()
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <form onSubmit={simpan} className="grid content-start gap-4" aria-busy={sibuk}>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 ref={judulForm} tabIndex={-1} className="ayat text-3xl text-hijau-dalam outline-none">
            {form.id ? 'Sunting warta' : 'Warta baru'}
          </h1>
          {form.id ? (
            <button type="button" onClick={mulaiBaru} className="text-sm font-semibold text-cokelat underline">
              Batal sunting
            </button>
          ) : null}
        </div>

        <label className="grid gap-1 text-sm font-semibold">
          Minggu
          <input className={bidang} type="date" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} required />
          {form.tanggal && hariDariIso(form.tanggal) !== 0 ? (
            <span className="font-normal text-lembut">{formatTanggalId(form.tanggal)} bukan hari Minggu. Tetap boleh untuk ibadah khusus.</span>
          ) : null}
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Tema
          <input className={bidang} placeholder="Bahasa Cinta: Waktu Berkualitas" value={form.tema} onChange={(e) => setForm({ ...form, tema: e.target.value })} required maxLength={200} />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Bacaan
          <input className={bidang} placeholder="Ulangan 6:4-9 & Kidung Agung 8:5-7" value={form.bacaan} onChange={(e) => setForm({ ...form, bacaan: e.target.value })} maxLength={300} />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Isi lembar, satu per baris
          <textarea
            className={`${bidang} min-h-32`}
            placeholder={'Pelayan ibadah Minggu ini\nPokok doa harian\nPengumuman majelis'}
            value={form.pokok}
            onChange={(e) => setForm({ ...form, pokok: e.target.value })}
            maxLength={4000}
          />
        </label>

        <div className="grid gap-1 text-sm">
          <span className="font-semibold">Berkas PDF</span>
          <label
            onDragOver={(e) => {
              e.preventDefault()
              setSeret(true)
            }}
            onDragLeave={() => setSeret(false)}
            onDrop={jatuh}
            className={`grid cursor-pointer gap-1 rounded-md border-2 border-dashed px-4 py-6 text-center focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-cokelat ${
              seret ? 'border-cokelat bg-kertas' : 'border-garis bg-kartu'
            }`}
          >
            <input
              ref={masukan}
              type="file"
              accept="application/pdf,.pdf"
              className="sr-only"
              onChange={(e) => pilih(e.target.files?.[0])}
            />
            {berkas ? (
              <>
                <span className="font-semibold text-tinta">{berkas.name}</span>
                <span className="text-lembut">{ukuranBerkas(berkas.size)}. Klik atau seret PDF lain untuk mengganti.</span>
              </>
            ) : lama?.ukuran ? (
              <>
                <span className="font-semibold text-tinta">PDF saat ini {ukuranBerkas(lama.ukuran)}</span>
                <span className="text-lembut">Seret PDF baru ke sini, atau klik untuk memilih, bila ingin mengganti.</span>
              </>
            ) : (
              <>
                <span className="font-semibold text-tinta">Seret PDF warta ke sini</span>
                <span className="text-lembut">atau klik untuk memilih berkas. Maksimal 10 MB.</span>
              </>
            )}
          </label>
          {berkas ? (
            <button
              type="button"
              className="justify-self-start text-sm text-cokelat underline"
              onClick={() => {
                setBerkas(null)
                if (masukan.current) masukan.current.value = ''
              }}
            >
              Batalkan pilihan berkas
            </button>
          ) : null}
          {lama?.ukuran && !berkas ? (
            <a href={urlPdf(lama.tanggal)} target="_blank" rel="noreferrer" className="justify-self-start text-sm text-cokelat underline">
              Lihat PDF saat ini
            </a>
          ) : null}
        </div>

        <label className="grid gap-1 text-sm font-semibold">
          Status
          <select className={bidang} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Isian['status'] })}>
            <option value="terbit">Terbit, tampil di situs</option>
            <option value="draf">Draf, belum tampil</option>
          </select>
        </label>

        <div className="flex flex-wrap items-center gap-4">
          <button disabled={sibuk} className="rounded-md bg-cokelat px-4 py-2 text-kertas disabled:opacity-60">
            {sibuk ? 'Mengunggah…' : form.id ? 'Simpan perubahan' : form.status === 'terbit' ? 'Terbitkan warta' : 'Simpan draf'}
          </button>
          {sibuk ? (
            <span className="flex min-w-40 flex-1 items-center gap-3 text-sm tabular-nums">
              <progress max={100} value={kemajuan ?? 0} className="h-2 flex-1 accent-cokelat" aria-label="Kemajuan unggahan" />
              {kemajuan}%
            </span>
          ) : null}
        </div>
        <p role="status" className={`min-h-6 text-sm ${pesan?.jenis === 'galat' ? 'font-semibold text-[#b3261e]' : 'text-cokelat'}`}>
          {pesan?.teks}
        </p>
      </form>

      <section aria-labelledby="judul-daftar" className="grid content-start gap-3">
        <h2 id="judul-daftar" className="text-xl">Semua warta</h2>
        {daftar === null ? <p className="text-sm text-lembut">Memuat…</p> : null}
        {daftar?.length === 0 ? <p className="text-sm text-lembut">Belum ada warta. Isi formulir untuk menerbitkan yang pertama.</p> : null}
        <ul className="divide-y divide-garis border-y border-garis">
          {daftar?.map((item) => (
            <li key={item.id} className={`grid gap-2 py-3 ${form.id === item.id ? 'bg-kartu' : ''}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <span className="font-semibold tabular-nums">{formatTanggalId(item.tanggal)}</span>
                <span className={`text-xs font-semibold ${item.status === 'terbit' ? 'text-cokelat' : 'text-lembut'}`}>
                  {item.status === 'terbit' ? 'Terbit' : 'Draf'}
                  {item.ukuran ? `, PDF ${ukuranBerkas(item.ukuran)}` : ', belum ada PDF'}
                </span>
              </div>
              <span>{item.tema}</span>
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <button type="button" className="font-semibold text-cokelat underline" onClick={() => sunting(item)}>
                  Sunting
                </button>
                {item.ukuran ? (
                  <a href={urlPdf(item.tanggal)} target="_blank" rel="noreferrer" className="text-cokelat underline">
                    Lihat PDF
                  </a>
                ) : null}
                {hapus === item.id ? (
                  <span className="flex flex-wrap items-center gap-3">
                    <span>Hapus warta ini beserta PDF-nya?</span>
                    <button type="button" className="rounded-md bg-[#b3261e] px-3 py-1 font-semibold text-white" onClick={() => void hapusWarta(item)}>
                      Ya, hapus
                    </button>
                    <button type="button" className="underline" onClick={() => setHapus(null)}>
                      Batal
                    </button>
                  </span>
                ) : (
                  <button type="button" className="text-[#b3261e] underline" onClick={() => setHapus(item.id)}>
                    Hapus
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

const bidang = 'rounded-md border border-garis bg-kartu px-3 py-2 font-normal'
