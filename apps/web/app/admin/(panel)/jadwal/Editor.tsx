'use client'

import { FormEvent, useEffect, useState, type ReactNode } from 'react'
import { formatTanggalId } from '@gkj/shared'
import { DaftarCMS, JudulHalaman, LencanaStatus, kelasBidang, kelasGalat, kelasTombol, sel } from '@/components/admin/ui'

type Rutin = { id: string; nama: string; hari: number; jamMulai: string; tempat: string; aktif: boolean }
type Agenda = { id: string; tanggal: string; nama: string; jamMulai: string; tempat: string; status: string }
type Batal = { id: string; tanggal: string; rutinId: string | null; agendaId: string | null; alasan: string }

const hari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']

export function EditorJadwal() {
  const [rutin, setRutin] = useState<Rutin[] | null>(null)
  const [agenda, setAgenda] = useState<Agenda[] | null>(null)
  const [batal, setBatal] = useState<Batal[] | null>(null)
  const [pesan, setPesan] = useState<{ jenis: 'ok' | 'galat'; teks: string } | null>(null)

  async function muat() {
    const res = await fetch('/layanan/jadwal/kelola')
    if (!res.ok) {
      setPesan({ jenis: 'galat', teks: 'Jadwal tidak termuat. Muat ulang halaman.' })
      return
    }
    const data = (await res.json()) as { rutin: Rutin[]; agenda: Agenda[]; pembatalan: Batal[] }
    setRutin(data.rutin)
    setAgenda(data.agenda)
    setBatal(data.pembatalan)
  }

  useEffect(() => {
    void muat()
  }, [])

  async function kirim(jalur: string, body: unknown) {
    const res = await fetch(jalur, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = (await res.json()) as { pesan?: string }
    setPesan(res.ok ? { jenis: 'ok', teks: 'Jadwal tersimpan.' } : { jenis: 'galat', teks: data.pesan ?? 'Jadwal belum tersimpan. Coba lagi.' })
    if (res.ok) await muat()
  }

  const namaRutin = new Map((rutin ?? []).map((item) => [item.id, item.nama]))
  const namaAgenda = new Map((agenda ?? []).map((item) => [item.id, item.nama]))

  return (
    <div className="grid gap-10">
      <div>
        <JudulHalaman judul="Jadwal" />
        <p role="status" className={`mt-3 min-h-6 text-sm ${pesan?.jenis === 'galat' ? kelasGalat : 'text-cokelat'}`}>
          {pesan?.teks}
        </p>
      </div>

      <Bagian judul="Jadwal rutin" keterangan="Berulang setiap minggu.">
        <Formulir
          onSubmit={(data) =>
            kirim('/layanan/jadwal/rutin', {
              nama: data.get('nama'),
              hari: Number(data.get('hari')),
              jamMulai: String(data.get('jam')).slice(0, 5),
              tempat: data.get('tempat'),
              bahasaIbadah: 'indonesia',
              aktif: true,
            })
          }
        >
          <input className={kelasBidang} name="nama" aria-label="Nama" placeholder="Nama kegiatan" required />
          <select className={kelasBidang} name="hari" aria-label="Hari">
            {hari.map((nama, indeks) => (
              <option key={nama} value={indeks}>
                {nama}
              </option>
            ))}
          </select>
          <input className={kelasBidang} name="jam" aria-label="Jam mulai" type="time" required />
          <input className={kelasBidang} name="tempat" aria-label="Tempat" placeholder="Tempat" required />
        </Formulir>
        {rutin ? (
          <DaftarCMS kolom={['Hari', 'Jam', 'Nama', 'Tempat', 'Status']} jumlah={rutin.length} kosong="Belum ada jadwal rutin.">
            {rutin.map((item) => (
              <tr key={item.id}>
                <td className={sel}>{hari[item.hari]}</td>
                <td className={`${sel} tabular-nums`}>{item.jamMulai}</td>
                <td className={sel}>{item.nama}</td>
                <td className={sel}>{item.tempat}</td>
                <td className={sel}>
                  <LencanaStatus status={item.aktif ? 'aktif' : 'nonaktif'} />
                </td>
              </tr>
            ))}
          </DaftarCMS>
        ) : (
          <p className="text-sm text-lembut">Memuat…</p>
        )}
      </Bagian>

      <Bagian judul="Agenda tanggal" keterangan="Kegiatan pada satu tanggal.">
        <Formulir
          onSubmit={(data) =>
            kirim('/layanan/jadwal/agenda', {
              tanggal: data.get('tanggal'),
              nama: data.get('nama'),
              jamMulai: String(data.get('jam')).slice(0, 5),
              tempat: data.get('tempat'),
              status: 'terbit',
            })
          }
        >
          <input className={kelasBidang} name="tanggal" aria-label="Tanggal" type="date" required />
          <input className={kelasBidang} name="nama" aria-label="Nama" placeholder="Nama kegiatan" required />
          <input className={kelasBidang} name="jam" aria-label="Jam mulai" type="time" required />
          <input className={kelasBidang} name="tempat" aria-label="Tempat" placeholder="Tempat" required />
        </Formulir>
        {agenda ? (
        <DaftarCMS kolom={['Tanggal', 'Jam', 'Nama', 'Tempat', 'Status']} jumlah={agenda.length} kosong="Belum ada agenda tanggal.">
          {agenda.map((item) => (
            <tr key={item.id}>
              <td className={`${sel} whitespace-nowrap tabular-nums`}>{formatTanggalId(item.tanggal)}</td>
              <td className={`${sel} tabular-nums`}>{item.jamMulai}</td>
              <td className={sel}>{item.nama}</td>
              <td className={sel}>{item.tempat}</td>
              <td className={sel}>
                <LencanaStatus status={item.status} />
              </td>
            </tr>
          ))}
        </DaftarCMS>
        ) : (
          <p className="text-sm text-lembut">Memuat…</p>
        )}
      </Bagian>

      <Bagian judul="Pembatalan" keterangan="Tandai kegiatan yang tidak jadi berlangsung.">
        <Formulir
          onSubmit={(data) =>
            kirim('/layanan/jadwal/pembatalan', {
              tanggal: data.get('tanggal'),
              rutinId: String(data.get('rutinId') ?? ''),
              agendaId: String(data.get('agendaId') ?? ''),
              alasan: data.get('alasan'),
            })
          }
        >
          <input className={kelasBidang} name="tanggal" aria-label="Tanggal" type="date" required />
          <select className={kelasBidang} name="rutinId" aria-label="Jadwal rutin">
            <option value="">Bukan jadwal rutin</option>
            {rutin?.map((item) => (
              <option key={item.id} value={item.id}>
                {item.nama}
              </option>
            ))}
          </select>
          <select className={kelasBidang} name="agendaId" aria-label="Agenda">
            <option value="">Bukan agenda</option>
            {(agenda ?? []).map((item) => (
              <option key={item.id} value={item.id}>
                {item.nama}
              </option>
            ))}
          </select>
          <input className={kelasBidang} name="alasan" aria-label="Alasan" placeholder="Alasan pembatalan" required />
        </Formulir>
        {batal ? (
        <DaftarCMS kolom={['Tanggal', 'Kegiatan', 'Alasan']} jumlah={batal.length} kosong="Belum ada pembatalan.">
          {(batal ?? []).map((item) => (
            <tr key={item.id}>
              <td className={`${sel} whitespace-nowrap tabular-nums`}>{formatTanggalId(item.tanggal)}</td>
              <td className={sel}>
                {(item.rutinId && namaRutin.get(item.rutinId)) || (item.agendaId && namaAgenda.get(item.agendaId)) || 'Kegiatan'}
              </td>
              <td className={sel}>{item.alasan}</td>
            </tr>
          ))}
        </DaftarCMS>
        ) : (
          <p className="text-sm text-lembut">Memuat…</p>
        )}
      </Bagian>
    </div>
  )
}

function Bagian({ judul, keterangan, children }: { judul: string; keterangan: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-garis pt-8">
      <div>
        <h2 className="font-judul text-2xl text-nila-dalam">{judul}</h2>
        <p className="mt-1 text-sm text-lembut">{keterangan}</p>
      </div>
      {children}
    </section>
  )
}

function Formulir({ children, onSubmit }: { children: ReactNode; onSubmit: (data: FormData) => void }) {
  function kirim(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit(new FormData(event.currentTarget))
    event.currentTarget.reset()
  }
  return (
    <form onSubmit={kirim} className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
      {children}
      <button className={`${kelasTombol} sm:col-span-2 lg:col-span-4 lg:justify-self-start`}>Simpan</button>
    </form>
  )
}
