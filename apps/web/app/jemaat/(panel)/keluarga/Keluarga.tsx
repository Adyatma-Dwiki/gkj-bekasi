'use client'

import Link from 'next/link'
import { FormEvent, useEffect, useState } from 'react'
import { JudulHalaman, LabelBidang, kelasBidang, kelasGalat, kelasTombol } from '@/components/admin/ui'
import {
  badanAnggota,
  barisDariPandangan,
  barisKosong,
  hubunganLabel,
  type BarisKeluarga,
  type Hubungan,
  type Pandangan,
} from '@/lib/jemaat'

export function Keluarga() {
  const [data, setData] = useState<Pandangan | null>(null)
  const [anggota, setAnggota] = useState<BarisKeluarga[]>([])
  const [pesan, setPesan] = useState('')
  const [ok, setOk] = useState(false)

  function isiDari(json: Pandangan) {
    setData(json)
    setAnggota(barisDariPandangan(json))
  }

  useEffect(() => {
    void (async () => {
      const res = await fetch('/layanan/jemaat/saya')
      if (res.status === 401) {
        window.location.href = '/jemaat/masuk'
        return
      }
      isiDari((await res.json()) as Pandangan)
    })()
  }, [])

  function ubah(indeks: number, ganti: Partial<BarisKeluarga>) {
    setAnggota(anggota.map((item, i) => (i === indeks ? { ...item, ...ganti } : item)))
  }

  async function simpan(event: FormEvent) {
    event.preventDefault()
    if (!data || data.diri.kepalaKeluarga !== 'ya') return
    const diri = data.diri
    if (!diri.jenisKelamin || !diri.tanggalLahir) {
      setPesan('Lengkapi identitas dulu sebelum menyimpan keluarga.')
      return
    }
    setPesan('')
    setOk(false)
    const res = await fetch('/layanan/jemaat/saya', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        kepalaKeluarga: 'ya',
        konfirmasiHapusKeluarga: false,
        namaLengkap: diri.namaLengkap,
        namaPanggilan: diri.namaPanggilan,
        pekerjaan: diri.pekerjaan,
        klasifikasi: diri.klasifikasi,
        kelompok: diri.kelompok,
        jenisKelamin: diri.jenisKelamin,
        tempatLahir: diri.tempatLahir,
        tanggalLahir: diri.tanggalLahir,
        alamat: diri.alamat,
        noHp: diri.noHp,
        statusDalamKeluarga: null,
        statusPernikahan: diri.statusPernikahan,
        baptisan: diri.baptisan,
        tanggalBaptis: diri.tanggalBaptis,
        sidi: diri.sidi,
        tanggalSidi: diri.tanggalSidi,
        anggotaKeluarga: badanAnggota(anggota),
      }),
    })
    const json = (await res.json()) as Pandangan & { pesan?: string }
    if (!res.ok) {
      setPesan(json.pesan ?? 'Isian belum bisa disimpan.')
      return
    }
    setOk(true)
    isiDari(json)
  }

  if (!data) return <p className="text-sm text-lembut">Memuat keluarga…</p>

  if (data.diri.kepalaKeluarga !== 'ya') {
    return (
      <div className="grid gap-6">
        <JudulHalaman judul="Keluarga" />
        {data.lembar ? (
          <section className="border border-garis bg-kartu p-5">
            <h2 className="font-judul text-xl text-nila-dalam">
              Keluarga {data.lembar.kepala.namaLengkap || data.lembar.kepala.nomorAnggota}
            </h2>
            <p className="mt-1 text-sm text-lembut">{data.lembar.kepala.alamat}</p>
            <ul className="mt-3 grid gap-1 text-sm">
              {data.lembar.anggota.map((item) => (
                <li key={item.hubunganId}>
                  {hubunganLabel[item.hubungan]}: {item.namaLengkap || item.nomorAnggota}
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <p className="border border-dashed border-garis bg-kartu px-4 py-8 text-sm leading-6 text-lembut">
            Anda belum terhubung ke lembar keluarga. Atur status kepala keluarga di Identitas bila Anda yang
            mendaftarkan keluarga.
          </p>
        )}
        <Link href="/jemaat/identitas" className={`${kelasTombol} w-fit no-underline`}>
          Buka identitas
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={simpan} className="grid gap-8">
      <JudulHalaman judul="Keluarga" />
      <p className="max-w-[42ch] text-sm leading-6 text-lembut">
        Cantumkan nomor jemaat bila anggota sudah punya akun. Jika belum, isi namanya.
      </p>

      {anggota.map((item, indeks) => (
        <div key={item.id ?? indeks} className="grid gap-3 border border-garis bg-kartu p-4 sm:grid-cols-2">
          <LabelBidang label="Nomor anggota, bila ada">
            <input
              className={kelasBidang}
              value={item.nomorAnggota}
              disabled={Boolean(item.id)}
              onChange={(e) => ubah(indeks, { nomorAnggota: e.target.value })}
            />
          </LabelBidang>
          <LabelBidang label="Hubungan">
            <select
              className={kelasBidang}
              value={item.hubungan}
              onChange={(e) => ubah(indeks, { hubungan: e.target.value as Hubungan })}
            >
              {Object.entries(hubunganLabel).map(([nilai, label]) => (
                <option key={nilai} value={nilai}>
                  {label}
                </option>
              ))}
            </select>
          </LabelBidang>
          {item.menunggu || item.nomorAnggota ? (
            <p className="text-sm text-lembut sm:col-span-2">
              {item.menunggu
                ? `Menunggu persetujuan nomor ${item.nomorAnggota}. Data pribadi belum terlihat.`
                : item.namaLengkap || 'Terhubung'}
            </p>
          ) : (
            <>
              <LabelBidang label="Nama">
                <input
                  className={kelasBidang}
                  value={item.namaLengkap}
                  onChange={(e) => ubah(indeks, { namaLengkap: e.target.value })}
                />
              </LabelBidang>
              <LabelBidang label="Tanggal lahir">
                <input
                  className={kelasBidang}
                  type="date"
                  value={item.tanggalLahir}
                  onChange={(e) => ubah(indeks, { tanggalLahir: e.target.value })}
                />
              </LabelBidang>
            </>
          )}
          <button
            type="button"
            className="justify-self-start text-sm font-semibold text-cokelat"
            onClick={() => setAnggota(anggota.filter((_, i) => i !== indeks))}
          >
            Hapus dari daftar
          </button>
        </div>
      ))}

      <button
        type="button"
        className="justify-self-start rounded-md border border-garis bg-kartu px-3 py-2 text-sm font-semibold"
        onClick={() => setAnggota([...anggota, barisKosong()])}
      >
        Tambah anggota
      </button>

      {pesan ? (
        <p className={kelasGalat} role="alert">
          {pesan}
        </p>
      ) : null}
      {ok ? <p className="text-sm font-semibold text-cokelat">Data tersimpan.</p> : null}
      <button className={`${kelasTombol} justify-self-start`} type="submit">
        Simpan keluarga
      </button>
    </form>
  )
}
