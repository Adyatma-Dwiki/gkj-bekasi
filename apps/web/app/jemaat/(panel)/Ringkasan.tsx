'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { JudulHalaman, kelasGalat, kelasTombol } from '@/components/admin/ui'
import { hubunganLabel, type Pandangan } from '@/lib/jemaat'

export function Ringkasan() {
  const [data, setData] = useState<Pandangan | null>(null)
  const [pesan, setPesan] = useState('')

  async function muat() {
    const res = await fetch('/layanan/jemaat/saya')
    if (res.status === 401) {
      window.location.href = '/jemaat/masuk'
      return
    }
    setData((await res.json()) as Pandangan)
  }

  useEffect(() => {
    void muat()
  }, [])

  async function jawab(id: string, setuju: boolean) {
    setPesan('')
    const res = await fetch(`/layanan/jemaat/hubungan/${id}/${setuju ? 'setujui' : 'tolak'}`, { method: 'POST' })
    const json = (await res.json()) as Pandangan & { pesan?: string }
    if (!res.ok) {
      setPesan(json.pesan ?? 'Permintaan tidak dapat dijawab.')
      return
    }
    setData(json)
  }

  if (!data) return <p className="text-sm text-lembut">Memuat ringkasan…</p>

  const { diri, lembar, permintaanMasuk } = data

  return (
    <div className="grid gap-8">
      <JudulHalaman judul="Ringkasan" />
      <p className="max-w-[42ch] text-sm leading-6 text-lembut">
        Perbarui identitas dan keluarga lewat menu di samping. Halaman ini terpisah dari situs publik.
      </p>

      {pesan ? (
        <p className={kelasGalat} role="alert">
          {pesan}
        </p>
      ) : null}

      {permintaanMasuk.map((item) => (
        <section key={item.hubunganId} className="border border-garis bg-kartu p-4">
          <p className="text-sm leading-6">
            Nomor {item.nomorKepala} menyatakan Anda sebagai {hubunganLabel[item.hubungan].toLowerCase()}.
          </p>
          <div className="mt-3 flex gap-3">
            <button type="button" className={kelasTombol} onClick={() => jawab(item.hubunganId, true)}>
              Setujui
            </button>
            <button
              type="button"
              className="rounded-md border border-garis bg-kartu px-4 py-2 text-sm font-semibold"
              onClick={() => jawab(item.hubunganId, false)}
            >
              Tolak
            </button>
          </div>
        </section>
      ))}

      <section className="grid gap-3 border border-garis bg-kartu p-5 sm:grid-cols-2">
        <div>
          <p className="text-xs text-lembut">Nama</p>
          <p className="font-semibold text-tinta">{diri.namaLengkap || 'Belum diisi'}</p>
        </div>
        <div>
          <p className="text-xs text-lembut">Nomor jemaat</p>
          <p className="font-semibold text-tinta">{diri.nomorAnggota}</p>
        </div>
        <div>
          <p className="text-xs text-lembut">Kelompok</p>
          <p className="font-semibold text-tinta">{diri.kelompok || '—'}</p>
        </div>
        <div>
          <p className="text-xs text-lembut">Kepala keluarga</p>
          <p className="font-semibold text-tinta">
            {diri.kepalaKeluarga === 'ya' ? 'Ya' : diri.kepalaKeluarga === 'tidak' ? 'Tidak' : 'Belum diisi'}
          </p>
        </div>
      </section>

      {lembar && diri.kepalaKeluarga !== 'ya' ? (
        <section className="border border-garis bg-kartu p-5">
          <h2 className="font-judul text-xl text-nila-dalam">
            Keluarga {lembar.kepala.namaLengkap || lembar.kepala.nomorAnggota}
          </h2>
          <p className="mt-1 text-sm text-lembut">{lembar.kepala.alamat}</p>
          <ul className="mt-3 grid gap-1 text-sm">
            {lembar.anggota.map((item) => (
              <li key={item.hubunganId}>
                {hubunganLabel[item.hubungan]}: {item.namaLengkap || item.nomorAnggota}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Link href="/jemaat/identitas" className={`${kelasTombol} no-underline`}>
          Ubah identitas
        </Link>
        <Link
          href="/jemaat/keluarga"
          className="rounded-md border border-garis bg-kartu px-4 py-2 text-sm font-semibold text-tinta no-underline"
        >
          Kelola keluarga
        </Link>
      </div>
    </div>
  )
}
