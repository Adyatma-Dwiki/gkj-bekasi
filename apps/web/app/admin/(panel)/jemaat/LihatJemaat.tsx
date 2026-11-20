'use client'

import { FormEvent, useEffect, useMemo, useState, type ReactNode } from 'react'
import { JudulHalaman, LabelBidang, kelasBidang, kelasGalat, kelasTombol } from '@/components/admin/ui'

type Hubungan = 'pasangan' | 'anak' | 'orangtua' | 'saudara' | 'lain' | string

type AnggotaKeluarga = {
  id: string
  hubungan: Hubungan
  namaLengkap: string
  nomorDitaut: string | null
  tanggalLahir: string | null
  status: string
  anggotaId: string | null
}

type RingkasAnggota = {
  id: string
  nomorAnggota: string
  namaLengkap: string
  tanggalLahir: string
  statusPernikahan: string
  kelompok: string
  peranKeluarga: string | null
}

type Ringkas = {
  id: string
  nomorAnggota: string
  namaLengkap: string
  namaPanggilan: string
  tanggalLahir: string
  kelompok: string
  klasifikasi: string
  kepalaKeluarga: string | null
  statusPernikahan: string
  peranKeluarga: string | null
  statusDalamKeluarga: string | null
}

type Detail = Ringkas & {
  keluargaDikepalai: null | {
    id: string
    nama: string
    wilayah: string
    tanggalNikah: string | null
    anggota: AnggotaKeluarga[]
  }
  rumah: null | {
    id: string
    nama: string
    wilayah: string
    tanggalNikah: string | null
    kepala: RingkasAnggota
    anggota: AnggotaKeluarga[]
  }
}

const labelHubungan: Record<string, string> = {
  pasangan: 'Pasangan',
  anak: 'Anak',
  orangtua: 'Orang tua',
  saudara: 'Saudara',
  lain: 'Lain',
  kepala: 'Kepala keluarga',
}

const BATAS_DAFTAR = 120

function formatLahir(nilai: string | null | undefined) {
  if (!nilai) return '—'
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(nilai)
  if (!m) return nilai
  const bulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
  const b = Number(m[2]) - 1
  return `${Number(m[3])} ${bulan[b] ?? m[2]} ${m[1]}`
}

function labelNikah(nilai: string | null | undefined) {
  const teks = (nilai ?? '').trim()
  if (!teks) return 'Belum tercatat'
  return teks
}

function anggotaRumah(pilih: Detail): AnggotaKeluarga[] {
  if (pilih.keluargaDikepalai?.anggota?.length) return pilih.keluargaDikepalai.anggota
  if (pilih.rumah?.anggota?.length) return pilih.rumah.anggota
  return []
}

function kelompokAnggota(pilih: { kelompok: string }) {
  return pilih.kelompok || '—'
}

export function LihatJemaat() {
  const [daftar, setDaftar] = useState<Ringkas[] | null>(null)
  const [cari, setCari] = useState('')
  const [kelompok, setKelompok] = useState('semua')
  const [pilihId, setPilihId] = useState<string | null>(null)
  const [detail, setDetail] = useState<Detail | null>(null)
  const [muatDetail, setMuatDetail] = useState(false)
  const [catatBuka, setCatatBuka] = useState(false)
  const [nomor, setNomor] = useState('')
  const [lahir, setLahir] = useState('')
  const [pesan, setPesan] = useState<{ jenis: 'ok' | 'galat'; teks: string } | null>(null)

  async function muat() {
    const res = await fetch('/layanan/jemaat')
    if (!res.ok) {
      setPesan({ jenis: 'galat', teks: 'Daftar jemaat tidak termuat. Muat ulang halaman.' })
      setDaftar([])
      return
    }
    setDaftar((await res.json()) as Ringkas[])
  }

  useEffect(() => {
    void muat()
  }, [])

  useEffect(() => {
    if (!pilihId) {
      setDetail(null)
      return
    }
    let batal = false
    setMuatDetail(true)
    void fetch(`/layanan/jemaat/${pilihId}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('gagal')
        return (await res.json()) as Detail
      })
      .then((data) => {
        if (!batal) setDetail(data)
      })
      .catch(() => {
        if (!batal) {
          setDetail(null)
          setPesan({ jenis: 'galat', teks: 'Detail jemaat tidak termuat.' })
        }
      })
      .finally(() => {
        if (!batal) setMuatDetail(false)
      })
    return () => {
      batal = true
    }
  }, [pilihId])

  const opsiKelompok = useMemo(() => {
    if (!daftar) return []
    const set = new Set<string>()
    for (const item of daftar) {
      const nilai = kelompokAnggota(item)
      if (nilai && nilai !== '—') set.add(nilai)
    }
    return [...set].sort((a, b) => a.localeCompare(b, 'id'))
  }, [daftar])

  const q = cari.trim().toLowerCase()
  const filterAktif = kelompok !== 'semua' || q.length >= 2

  const tersaring = useMemo(() => {
    if (!daftar || !filterAktif) return []
    return daftar.filter((item) => {
      const kel = kelompokAnggota(item)
      if (kelompok !== 'semua' && kel !== kelompok) return false
      if (q.length < 2) return true
      return (
        item.namaLengkap.toLowerCase().includes(q) ||
        item.nomorAnggota.toLowerCase().includes(q) ||
        item.namaPanggilan.toLowerCase().includes(q) ||
        kel.toLowerCase().includes(q)
      )
    })
  }, [cari, daftar, filterAktif, kelompok, q])

  const tampil = tersaring.slice(0, BATAS_DAFTAR)

  async function tambah(event: FormEvent) {
    event.preventDefault()
    const res = await fetch('/layanan/jemaat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ nomorAnggota: nomor, tanggalLahir: lahir }),
    })
    const data = (await res.json()) as { pesan?: string; id?: string }
    if (!res.ok) {
      setPesan({ jenis: 'galat', teks: data.pesan ?? 'Nomor belum tercatat. Coba lagi.' })
      return
    }
    const nomorBaru = nomor.trim()
    setPesan({ jenis: 'ok', teks: 'Nomor anggota tercatat.' })
    setNomor('')
    setLahir('')
    setCatatBuka(false)
    await muat()
    if (data.id) {
      setKelompok('semua')
      setCari(nomorBaru)
      setPilihId(data.id)
    }
  }

  return (
    <div className="grid gap-6">
      <JudulHalaman judul="Jemaat">
        <button type="button" className={kelasTombol} onClick={() => setCatatBuka((v) => !v)} aria-expanded={catatBuka}>
          {catatBuka ? 'Tutup formulir' : 'Catat nomor'}
        </button>
      </JudulHalaman>

      {catatBuka ? (
        <form onSubmit={tambah} className="grid max-w-xl gap-4 border border-garis bg-kartu p-4">
          <LabelBidang label="Nomor anggota">
            <input className={kelasBidang} value={nomor} onChange={(e) => setNomor(e.target.value)} required />
          </LabelBidang>
          <LabelBidang
            label="Tanggal lahir"
            petunjuk="Ditulis DDMMYYYY. Sandi masuk jemaat memakai DDMMYY dari tanggal ini."
          >
            <input
              className={kelasBidang}
              type="password"
              autoComplete="new-password"
              value={lahir}
              onChange={(e) => setLahir(e.target.value)}
              required
            />
          </LabelBidang>
          <button className={`${kelasTombol} justify-self-start`}>Simpan nomor</button>
        </form>
      ) : null}

      <p role="status" className={`min-h-5 text-sm ${pesan?.jenis === 'galat' ? kelasGalat : 'text-cokelat'}`}>
        {pesan?.teks}
      </p>

      <div className="flex flex-wrap items-end gap-3">
        <label className="grid min-w-[14rem] flex-1 gap-1.5 text-sm font-semibold">
          Cari jemaat
          <input
            className={kelasBidang}
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Minimal 2 huruf: nama atau nomor"
            type="search"
          />
        </label>
        <label className="grid min-w-[12rem] gap-1.5 text-sm font-semibold">
          Kelompok
          <select className={kelasBidang} value={kelompok} onChange={(e) => setKelompok(e.target.value)}>
            <option value="semua">Semua kelompok</option>
            {opsiKelompok.map((nilai) => (
              <option key={nilai} value={nilai}>
                {nilai}
              </option>
            ))}
          </select>
        </label>
      </div>

      {daftar === null ? <p className="text-sm text-lembut">Memuat daftar jemaat…</p> : null}

      {daftar && !filterAktif ? (
        <p className="border border-dashed border-garis bg-kartu px-4 py-8 text-sm leading-6 text-lembut">
          Ada {daftar.length.toLocaleString('id-ID')} jemaat. Ketik minimal 2 huruf di pencarian, atau pilih kelompok,
          lalu klik nama untuk melihat keluarga.
        </p>
      ) : null}

      {daftar && filterAktif ? (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-0 lg:overflow-hidden lg:border lg:border-garis lg:bg-kartu">
          <div className="border border-garis bg-kartu lg:border-0 lg:border-r lg:border-garis">
            <div className="flex items-baseline justify-between border-b border-garis px-4 py-3">
              <p className="text-sm font-semibold text-nila-dalam">Daftar</p>
              <p className="text-xs tabular-nums text-lembut">
                {tampil.length}
                {tersaring.length > BATAS_DAFTAR ? ` dari ${tersaring.length}` : ''} orang
              </p>
            </div>
            {tampil.length === 0 ? (
              <p className="px-4 py-8 text-sm leading-6 text-lembut">
                Tidak ada jemaat yang cocok. Ubah pencarian atau kelompok.
              </p>
            ) : (
              <ul
                className="max-h-[28rem] divide-y divide-garis overflow-y-auto lg:max-h-[min(70vh,40rem)]"
                role="listbox"
                aria-label="Daftar jemaat"
              >
                {tampil.map((item) => {
                  const nyala = item.id === pilihId
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={nyala}
                        onClick={() => setPilihId(item.id)}
                        className={`grid w-full grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 border-l-[3px] px-4 py-3 text-left transition-colors ${
                          nyala ? 'border-cokelat bg-mori/80' : 'border-transparent hover:bg-mori/50'
                        }`}
                      >
                        <span className="truncate text-sm font-semibold text-tinta">
                          {item.namaLengkap || 'Belum mengisi nama'}
                        </span>
                        <span className="text-xs tabular-nums text-lembut">{item.nomorAnggota}</span>
                        <span className="col-span-2 truncate text-xs text-lembut">{kelompokAnggota(item)}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
            {tersaring.length > BATAS_DAFTAR ? (
              <p className="border-t border-garis px-4 py-2 text-xs text-lembut">
                Menampilkan {BATAS_DAFTAR} pertama. Persempit pencarian untuk hasil lebih tepat.
              </p>
            ) : null}
          </div>

          <div className="min-w-0 border border-garis bg-kartu p-5 lg:border-0 lg:p-7" aria-live="polite">
            {muatDetail ? <p className="text-sm text-lembut">Memuat detail…</p> : null}
            {!muatDetail && detail ? <DetailJemaat orang={detail} /> : null}
            {!muatDetail && !detail ? (
              <p className="text-sm text-lembut">Pilih nama di daftar untuk melihat detail keluarga.</p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}

type BarisOrangtua = {
  id: string
  namaLengkap: string
  nomor: string | null
  tanggalLahir: string | null
  status?: string
  hubungan: string
}

function DetailJemaat({ orang }: { orang: Detail }) {
  const baris = anggotaRumah(orang)
  const peran = orang.statusDalamKeluarga ?? orang.peranKeluarga
  const adalahAnak = peran === 'anak' || baris.some((item) => item.anggotaId === orang.id && item.hubungan === 'anak')
  const pasangan = baris.filter((item) => item.hubungan === 'pasangan')
  const anak = baris.filter((item) => item.hubungan === 'anak' && item.anggotaId !== orang.id)
  const saudaraEksplisit = baris.filter((item) => item.hubungan === 'saudara')
  const saudara = [...saudaraEksplisit, ...(adalahAnak ? anak.filter((item) => !saudaraEksplisit.some((s) => s.id === item.id)) : [])]
  const orangtuaEksplisit = baris.filter((item) => item.hubungan === 'orangtua')
  const kepalaRumah =
    orang.rumah?.kepala && orang.rumah.kepala.id !== orang.id ? orang.rumah.kepala : null
  const orangtuaTurunan: BarisOrangtua[] = []
  if (orangtuaEksplisit.length === 0 && adalahAnak) {
    if (kepalaRumah) {
      orangtuaTurunan.push({
        id: `kepala-${kepalaRumah.id}`,
        namaLengkap: kepalaRumah.namaLengkap,
        nomor: kepalaRumah.nomorAnggota,
        tanggalLahir: kepalaRumah.tanggalLahir,
        status: kepalaRumah.statusPernikahan,
        hubungan: 'orangtua',
      })
    }
    for (const item of pasangan) {
      orangtuaTurunan.push({
        id: item.id,
        namaLengkap: item.namaLengkap,
        nomor: item.nomorDitaut,
        tanggalLahir: item.tanggalLahir,
        hubungan: 'orangtua',
      })
    }
  }
  const orangtua: BarisOrangtua[] =
    orangtuaEksplisit.length > 0
      ? orangtuaEksplisit.map((item) => ({
          id: item.id,
          namaLengkap: item.namaLengkap,
          nomor: item.nomorDitaut,
          tanggalLahir: item.tanggalLahir,
          hubungan: item.hubungan,
        }))
      : orangtuaTurunan
  const lain = baris.filter((item) => !['orangtua', 'saudara', 'pasangan', 'anak'].includes(item.hubungan))
  const tampilPasangan = !adalahAnak ? pasangan : []
  const tampilAnak = orang.kepalaKeluarga === 'ya' || peran === 'kepala' || peran === 'pasangan' ? anak : []

  return (
    <article className="detail-jemaat grid gap-8">
      <header className="grid gap-3 border-b border-garis pb-6">
        <p className="text-sm text-lembut">Detail jemaat</p>
        <h2 className="font-judul text-3xl font-bold tracking-tight text-nila-dalam sm:text-4xl">
          {orang.namaLengkap || 'Belum mengisi nama'}
        </h2>
        <dl className="grid gap-3 sm:grid-cols-3">
          <div>
            <dt className="text-xs text-lembut">Nomor jemaat</dt>
            <dd className="mt-1 text-sm font-semibold tabular-nums">{orang.nomorAnggota}</dd>
          </div>
          <div>
            <dt className="text-xs text-lembut">Kelompok</dt>
            <dd className="mt-1 text-sm font-semibold">{kelompokAnggota(orang)}</dd>
          </div>
          <div>
            <dt className="text-xs text-lembut">Status pernikahan</dt>
            <dd className="mt-1 text-sm font-semibold">{labelNikah(orang.statusPernikahan)}</dd>
          </div>
          <div>
            <dt className="text-xs text-lembut">Tanggal lahir</dt>
            <dd className="mt-1 text-sm font-semibold">{formatLahir(orang.tanggalLahir)}</dd>
          </div>
          <div>
            <dt className="text-xs text-lembut">Peran</dt>
            <dd className="mt-1 text-sm font-semibold">
              {orang.kepalaKeluarga === 'ya'
                ? 'Kepala keluarga'
                : labelHubungan[peran ?? ''] ?? 'Anggota'}
            </dd>
          </div>
        </dl>
      </header>

      <section className="grid gap-6">
        <h3 className="font-judul text-xl text-nila-dalam">Keluarga jemaat</h3>

        <BagianKeluarga judul="Orang tua">
          {orangtua.length === 0 ? (
            <p className="text-sm text-lembut">Belum ada data orang tua pada keluarga ini.</p>
          ) : (
            orangtua.map((item) => (
              <BarisKeluarga
                key={item.id}
                nama={item.namaLengkap || 'Tanpa nama'}
                nomor={item.nomor}
                lahir={item.tanggalLahir}
                status={item.status}
                hubungan={item.hubungan}
              />
            ))
          )}
        </BagianKeluarga>

        <BagianKeluarga judul="Saudara">
          {saudara.length === 0 ? (
            <p className="text-sm text-lembut">Belum ada saudara tercatat.</p>
          ) : (
            saudara.map((item) => (
              <BarisKeluarga
                key={item.id}
                nama={item.namaLengkap || 'Tanpa nama'}
                nomor={item.nomorDitaut}
                lahir={item.tanggalLahir}
                hubungan={item.hubungan === 'anak' ? 'saudara' : item.hubungan}
              />
            ))
          )}
        </BagianKeluarga>

        {tampilPasangan.length > 0 ? (
          <BagianKeluarga judul="Pasangan">
            {tampilPasangan.map((item) => (
              <BarisKeluarga
                key={item.id}
                nama={item.namaLengkap || 'Tanpa nama'}
                nomor={item.nomorDitaut}
                lahir={item.tanggalLahir}
                hubungan={item.hubungan}
              />
            ))}
          </BagianKeluarga>
        ) : null}

        {tampilAnak.length > 0 ? (
          <BagianKeluarga judul="Anak">
            {tampilAnak.map((item) => (
              <BarisKeluarga
                key={item.id}
                nama={item.namaLengkap || 'Tanpa nama'}
                nomor={item.nomorDitaut}
                lahir={item.tanggalLahir}
                hubungan={item.hubungan}
              />
            ))}
          </BagianKeluarga>
        ) : null}

        {lain.length > 0 ? (
          <BagianKeluarga judul="Anggota lain">
            {lain.map((item) => (
              <BarisKeluarga
                key={item.id}
                nama={item.namaLengkap || 'Tanpa nama'}
                nomor={item.nomorDitaut}
                lahir={item.tanggalLahir}
                hubungan={item.hubungan}
              />
            ))}
          </BagianKeluarga>
        ) : null}

        {baris.length === 0 && orangtua.length === 0 ? (
          <p className="border border-dashed border-garis px-4 py-6 text-sm leading-6 text-lembut">
            Belum ada lembar keluarga. Jemaat dapat mengisinya lewat halaman Data Jemaat.
          </p>
        ) : null}
      </section>
    </article>
  )
}

function BagianKeluarga({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <div className="grid gap-2">
      <h4 className="text-sm font-semibold text-cokelat">{judul}</h4>
      <div className="grid divide-y divide-garis border-y border-garis">{children}</div>
    </div>
  )
}

function BarisKeluarga({
  nama,
  nomor,
  lahir,
  status,
  hubungan,
}: {
  nama: string
  nomor: string | null
  lahir: string | null
  status?: string
  hubungan: string
}) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,0.7fr)_minmax(0,0.9fr)] sm:items-baseline sm:gap-4">
      <div>
        <p className="text-sm font-semibold text-tinta">{nama}</p>
        <p className="text-xs text-lembut">{labelHubungan[hubungan] ?? hubungan}</p>
      </div>
      <p className="text-sm tabular-nums text-lembut">{nomor || 'Tanpa nomor'}</p>
      <div className="text-sm text-lembut">
        <p>{formatLahir(lahir)}</p>
        {status ? <p>{labelNikah(status)}</p> : null}
      </div>
    </div>
  )
}
