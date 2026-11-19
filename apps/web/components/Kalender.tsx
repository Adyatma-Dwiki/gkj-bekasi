'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { SARING, URUTAN, type HariKalender, type ItemKalender, type Kelompok } from '@/lib/bulan'

export type { HariKalender, ItemKalender }

const BAHASA: Record<string, string> = {
  indonesia: 'Indonesia',
  jawa: 'Jawa',
  campuran: 'Indonesia dan Jawa',
}

const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

function pad(angka: number) {
  return String(angka).padStart(2, '0')
}

function tanggalUtc(iso: string) {
  const [tahun, bulan, hari] = iso.split('-').map(Number)
  return new Date(Date.UTC(tahun, bulan - 1, hari, 12))
}

function judulTanggal(iso: string) {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(tanggalUtc(iso))
}

function namaBulan(bulan: string, gaya: 'long' | 'short') {
  const [tahun, angka] = bulan.split('-').map(Number)
  const teks = new Intl.DateTimeFormat('id-ID', { timeZone: 'UTC', month: gaya, year: 'numeric' }).format(
    new Date(Date.UTC(tahun, angka - 1, 1)),
  )
  return gaya === 'long' ? teks.charAt(0).toUpperCase() + teks.slice(1) : teks
}

function petak(bulan: string) {
  const [tahun, angka] = bulan.split('-').map(Number)
  const awal = new Date(Date.UTC(tahun, angka - 1, 1))
  const jumlah = new Date(Date.UTC(tahun, angka, 0)).getUTCDate()
  const sel: Array<string | null> = Array.from({ length: awal.getUTCDay() }, () => null)
  for (let hari = 1; hari <= jumlah; hari += 1) sel.push(`${tahun}-${pad(angka)}-${pad(hari)}`)
  while (sel.length % 7 !== 0) sel.push(null)
  return sel
}

function jam(item: ItemKalender) {
  return item.jamSelesai ? `${item.jamMulai}–${item.jamSelesai}` : item.jamMulai
}

function jamIcs(nilai: string) {
  const [jam, menit] = nilai.split(':')
  return `${jam}${menit}00`
}

function jamBerikut(nilai: string) {
  const [jam, menit] = nilai.split(':').map(Number)
  const total = (jam * 60 + menit + 60) % (24 * 60)
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`
}

function icsAman(nilai: string) {
  return nilai.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;')
}

function unduhIcs(item: ItemKalender, tanggal: string) {
  const stempel = tanggal.replaceAll('-', '')
  const selesai = item.jamSelesai ?? jamBerikut(item.jamMulai)
  const isi = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//GKJ Bekasi//Jadwal//ID',
    'BEGIN:VEVENT',
    `UID:${item.id}-${tanggal}@gkjbekasi.local`,
    `DTSTART;TZID=Asia/Jakarta:${stempel}T${jamIcs(item.jamMulai)}`,
    `DTEND;TZID=Asia/Jakarta:${stempel}T${jamIcs(selesai)}`,
    `SUMMARY:${icsAman(item.nama)}`,
    `LOCATION:${icsAman(item.tempat)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const tautan = document.createElement('a')
  tautan.href = URL.createObjectURL(new Blob([isi], { type: 'text/calendar' }))
  tautan.download = `${item.nama}.ics`
  tautan.click()
  window.setTimeout(() => URL.revokeObjectURL(tautan.href), 1000)
}

function adaIsi(satu: HariKalender | undefined) {
  return Boolean(satu?.item.some((item) => !item.batal))
}

function awalPilih(bulan: string, hari: HariKalender[], hariIni: string) {
  if (hariIni.startsWith(bulan) && adaIsi(hari.find((satu) => satu.tanggal === hariIni))) return hariIni
  return (
    hari.find((satu) => satu.tanggal >= hariIni && adaIsi(satu))?.tanggal ??
    hari.find((satu) => adaIsi(satu))?.tanggal ??
    (hariIni.startsWith(bulan) ? hariIni : `${bulan}-01`)
  )
}

export function Kalender({
  bulan,
  sebelumnya,
  berikutnya,
  hari,
  hariIni,
  jalur = '/jadwal',
  judul,
  padat = false,
}: {
  bulan: string
  sebelumnya: string
  berikutnya: string
  hari: HariKalender[]
  hariIni: string
  jalur?: string
  judul?: string
  padat?: boolean
}) {
  const [pilih, setPilih] = useState<string | null>(() => awalPilih(bulan, hari, hariIni))
  const [fokus, setFokus] = useState<string | null>(null)
  const [saring, setSaring] = useState<'semua' | Kelompok>('semua')
  const sel = useMemo(() => petak(bulan), [bulan])
  const menurutTanggal = useMemo(() => new Map(hari.map((satu) => [satu.tanggal, satu.item])), [hari])

  function cocok(item: ItemKalender) {
    return saring === 'semua' || item.kelompok === saring
  }

  function urut(daftar: ItemKalender[]) {
    return [...daftar].sort((a, b) => a.jamMulai.localeCompare(b.jamMulai) || URUTAN[a.kelompok] - URUTAN[b.kelompok])
  }

  const hariTerlihat = hari
    .map((satu) => ({ tanggal: satu.tanggal, item: urut(satu.item.filter(cocok)) }))
    .filter((satu) => satu.item.length > 0)
  const itemPilih = pilih ? urut((menurutTanggal.get(pilih) ?? []).filter(cocok)) : []
  const utama = itemPilih.find((item) => item.id === fokus) ?? itemPilih.find((item) => !item.batal) ?? itemPilih[0]
  const lainnya = itemPilih.filter((item) => item !== utama)
  const jumlahBulan = hariTerlihat.reduce((jumlah, satu) => jumlah + satu.item.length, 0)
  const href = (nilai: string) => `${jalur}?bulan=${nilai}${jalur === '/' ? '#ibadah' : ''}`

  return (
    <section className={padat ? '' : 'mx-auto max-w-6xl px-5 py-12 sm:px-8 md:py-16'}>
      <div className={`flex flex-col gap-6 border-b border-garis pb-6 ${judul ? 'lg:flex-row lg:items-end lg:justify-between' : ''}`}>
        {judul ? <h2 className="text-4xl font-medium tracking-tight text-tinta">{judul}</h2> : null}
        <div className="flex flex-wrap gap-x-5 gap-y-2" role="group" aria-label="Saringan jadwal">
          {SARING.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={saring === item.id}
              className={`pb-1 text-sm ${saring === item.id ? 'border-b border-tinta text-tinta' : 'text-lembut hover:text-tinta'}`}
              onClick={() => {
                setSaring(item.id)
                setFokus(null)
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-10 grid items-start gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="flex items-end justify-between gap-4">
            <h3 className="text-3xl font-medium tracking-tight text-tinta">{namaBulan(bulan, 'long')}</h3>
            <div className="flex items-center gap-3 text-sm text-lembut">
              <span className="tabular-nums">{namaBulan(bulan, 'short')}</span>
              <Link href={href(sebelumnya)} className="inline-flex h-8 w-8 items-center justify-center text-tinta no-underline hover:text-masa-tinta" aria-label="Bulan sebelumnya">
                ‹
              </Link>
              <Link href={href(berikutnya)} className="inline-flex h-8 w-8 items-center justify-center text-tinta no-underline hover:text-masa-tinta" aria-label="Bulan berikutnya">
                ›
              </Link>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-7 gap-y-2 text-center text-xs text-lembut">
            {HARI.map((nama) => (
              <div key={nama} className="pb-2">{nama}</div>
            ))}
            {sel.map((iso, indeks) => {
              if (!iso) return <div key={`kosong-${indeks}`} />
              const jumlah = (menurutTanggal.get(iso) ?? []).filter(cocok).length
              const terpilih = iso === pilih
              const iniHari = iso === hariIni
              const angka = Number(iso.slice(8))
              return (
                <button
                  key={iso}
                  type="button"
                  aria-pressed={terpilih}
                  aria-label={`${judulTanggal(iso)}, ${jumlah} event`}
                  className={`mx-auto flex h-12 w-10 flex-col items-center justify-center rounded-sm ${terpilih ? 'bg-masa text-masa-teks' : iniHari ? 'bg-mori text-tinta' : 'text-tinta hover:bg-mori'}`}
                  onClick={() => {
                    setPilih(iso)
                    setFokus(null)
                  }}
                >
                  <span className="text-sm tabular-nums">{angka}</span>
                  <span className={`text-[10px] leading-none tabular-nums ${jumlah === 0 ? 'invisible' : terpilih ? 'text-masa-teks' : 'text-masa-tinta'}`}>{jumlah || 1}</span>
                </button>
              )
            })}
          </div>
          <div className="mt-6 flex items-center justify-between gap-4 text-xs text-lembut">
            <span>{pilih ? judulTanggal(pilih) : `${jumlahBulan} kegiatan pada ${namaBulan(bulan, 'long')}`}</span>
            {pilih ? (
              <button type="button" className="border-b border-tinta text-tinta" onClick={() => setPilih(null)}>
                Tampilkan sebulan
              </button>
            ) : null}
          </div>
        </div>

        <div className="lg:col-span-7 lg:border-l lg:border-garis lg:pl-10">
          {pilih && utama ? <Detail item={utama} tanggal={pilih} lainnya={lainnya} onPilih={setFokus} /> : null}
          {pilih && !utama ? (
            <p className="text-sm leading-relaxed text-lembut">Tidak ada event pada {judulTanggal(pilih)}.</p>
          ) : null}
          {!pilih ? <DaftarBulan hari={hariTerlihat} onPilih={setPilih} /> : null}
        </div>
      </div>
    </section>
  )
}

function Detail({
  item,
  tanggal,
  lainnya,
  onPilih,
}: {
  item: ItemKalender
  tanggal: string
  lainnya: ItemKalender[]
  onPilih: (id: string) => void
}) {
  const bahasa = item.bahasaIbadah ? BAHASA[item.bahasaIbadah] : null
  return (
    <article>
      <p className="text-xs font-medium text-soga">{item.batal ? 'Dibatalkan' : SARING.find((saring) => saring.id === item.kelompok)?.label}</p>
      <p className="mt-3 text-sm text-lembut">
        {judulTanggal(tanggal)}
        <span className="px-2">·</span>
        <span className="tabular-nums">{jam(item)} WIB</span>
      </p>
      <h3 className={`mt-3 text-3xl font-medium tracking-tight text-tinta sm:text-4xl ${item.batal ? 'line-through decoration-1' : ''}`}>{item.nama}</h3>
      {item.catatan ? <p className="mt-4 max-w-xl text-sm leading-relaxed text-lembut">{item.catatan}</p> : null}
      {item.batal ? <p className="mt-4 text-sm text-lembut">{item.alasan}</p> : null}
      <p className="mt-4 text-sm text-lembut">
        {item.tempat}
        {bahasa ? <span> · {bahasa}</span> : null}
      </p>
      {item.batal ? null : (
        <button
          type="button"
          className="mt-6 inline-flex min-h-11 items-center bg-masa px-5 text-[13px] font-medium text-masa-teks hover:brightness-110"
          onClick={() => unduhIcs(item, tanggal)}
        >
          Tambah ke kalender
        </button>
      )}
      {lainnya.length > 0 ? (
        <ul className="mt-8 divide-y divide-garis border-t border-garis">
          {lainnya.map((satu) => (
            <li key={`${satu.id}-${satu.batal}`}>
              <button type="button" className="flex w-full items-baseline justify-between gap-4 py-3 text-left" onClick={() => onPilih(satu.id)}>
                <span className={satu.batal ? 'text-sm text-lembut line-through' : 'text-sm text-tinta'}>{satu.nama}</span>
                <span className="shrink-0 text-xs tabular-nums text-masa-tinta">{jam(satu)}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  )
}

function DaftarBulan({ hari, onPilih }: { hari: HariKalender[]; onPilih: (tanggal: string) => void }) {
  if (hari.length === 0) return <p className="text-sm text-lembut">Belum ada event pada bulan ini.</p>
  return (
    <ul className="divide-y divide-garis border-t border-garis">
      {hari.map((satu) => (
        <li key={satu.tanggal}>
          <button type="button" className="flex w-full items-baseline justify-between gap-4 py-4 text-left" onClick={() => onPilih(satu.tanggal)}>
            <span>
              <span className="block text-sm text-tinta">{judulTanggal(satu.tanggal)}</span>
              <span className="mt-1 block text-xs text-lembut">{satu.item[0]?.nama}</span>
            </span>
            <span className="shrink-0 text-xs tabular-nums text-masa-tinta">{satu.item.length}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
