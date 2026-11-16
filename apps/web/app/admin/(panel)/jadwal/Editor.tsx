'use client'

import { FormEvent, useEffect, useState } from 'react'

type Rutin = { id: string; nama: string; hari: number; jamMulai: string; tempat: string; aktif: boolean }
type Agenda = { id: string; tanggal: string; nama: string; jamMulai: string; tempat: string; status: string }
type Batal = { id: string; tanggal: string; rutinId: string | null; agendaId: string | null; alasan: string }

const hari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']

export function EditorJadwal() {
  const [rutin, setRutin] = useState<Rutin[]>([])
  const [agenda, setAgenda] = useState<Agenda[]>([])
  const [batal, setBatal] = useState<Batal[]>([])
  const [pesan, setPesan] = useState('')

  async function muat() {
    const res = await fetch('/layanan/jadwal/kelola')
    if (!res.ok) return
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
    setPesan(res.ok ? 'Tersimpan.' : data.pesan ?? 'Gagal menyimpan.')
    if (res.ok) await muat()
  }

  return (
    <div className="grid gap-8">
      <h1 className="ayat text-3xl text-hijau-dalam">Jadwal</h1>
      {pesan ? <p className="text-sm">{pesan}</p> : null}
      <Formulir judul="Jadwal rutin" onSubmit={(data) => kirim('/layanan/jadwal/rutin', {
        nama: data.get('nama'),
        hari: Number(data.get('hari')),
        jamMulai: String(data.get('jam')).slice(0, 5),
        tempat: data.get('tempat'),
        bahasaIbadah: 'indonesia',
        aktif: true,
      })}>
        <input className={bidang} name="nama" placeholder="Nama" required />
        <select className={bidang} name="hari">{hari.map((nama, indeks) => <option key={nama} value={indeks}>{nama}</option>)}</select>
        <input className={bidang} name="jam" type="time" required />
        <input className={bidang} name="tempat" placeholder="Tempat" required />
      </Formulir>
      <ul className="text-sm">{rutin.map((item) => <li key={item.id}>{hari[item.hari]} {item.jamMulai} {item.nama}{item.aktif ? '' : ' (nonaktif)'}</li>)}</ul>
      <Formulir judul="Agenda tanggal" onSubmit={(data) => kirim('/layanan/jadwal/agenda', {
        tanggal: data.get('tanggal'),
        nama: data.get('nama'),
        jamMulai: String(data.get('jam')).slice(0, 5),
        tempat: data.get('tempat'),
        status: 'terbit',
      })}>
        <input className={bidang} name="tanggal" type="date" required />
        <input className={bidang} name="nama" placeholder="Nama" required />
        <input className={bidang} name="jam" type="time" required />
        <input className={bidang} name="tempat" placeholder="Tempat" required />
      </Formulir>
      <ul className="text-sm">{agenda.map((item) => <li key={item.id}>{item.tanggal} {item.jamMulai} {item.nama} · {item.status}</li>)}</ul>
      <Formulir judul="Pembatalan" onSubmit={(data) => kirim('/layanan/jadwal/pembatalan', {
        tanggal: data.get('tanggal'),
        rutinId: String(data.get('rutinId') ?? ''),
        agendaId: String(data.get('agendaId') ?? ''),
        alasan: data.get('alasan'),
      })}>
        <input className={bidang} name="tanggal" type="date" required />
        <select className={bidang} name="rutinId"><option value="">Bukan rutin</option>{rutin.map((item) => <option key={item.id} value={item.id}>{item.nama}</option>)}</select>
        <select className={bidang} name="agendaId"><option value="">Bukan agenda</option>{agenda.map((item) => <option key={item.id} value={item.id}>{item.nama}</option>)}</select>
        <input className={bidang} name="alasan" placeholder="Alasan" required />
      </Formulir>
      <ul className="text-sm">{batal.map((item) => <li key={item.id}>{item.tanggal}: {item.alasan}</li>)}</ul>
    </div>
  )
}

function Formulir({ judul, children, onSubmit }: { judul: string; children: React.ReactNode; onSubmit: (data: FormData) => void }) {
  function kirim(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit(new FormData(event.currentTarget))
    event.currentTarget.reset()
  }
  return (
    <form onSubmit={kirim} className="grid gap-2">
      <h2 className="text-xl text-cokelat">{judul}</h2>
      {children}
      <button className="justify-self-start rounded-md bg-cokelat px-3 py-2 text-kertas">Simpan</button>
    </form>
  )
}

const bidang = 'rounded-md border border-garis bg-kartu px-3 py-2'
