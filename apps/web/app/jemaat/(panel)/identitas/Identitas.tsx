'use client'

import { FormEvent, useEffect, useState } from 'react'
import { JudulHalaman, LabelBidang, kelasBidang, kelasGalat, kelasTombol } from '@/components/admin/ui'
import {
  badanAnggota,
  barisDariPandangan,
  hubunganLabel,
  statusLabel,
  type Hubungan,
  type Kelamin,
  type Pandangan,
  type StatusJemaat,
} from '@/lib/jemaat'

export function Identitas() {
  const [data, setData] = useState<Pandangan | null>(null)
  const [pilihan, setPilihan] = useState<'ya' | 'tidak' | null>(null)
  const [nama, setNama] = useState('')
  const [panggilan, setPanggilan] = useState('')
  const [pekerjaan, setPekerjaan] = useState('')
  const [status, setStatus] = useState<StatusJemaat>('warga')
  const [kelompok, setKelompok] = useState('')
  const [kelamin, setKelamin] = useState<Kelamin | ''>('')
  const [tempat, setTempat] = useState('')
  const [lahir, setLahir] = useState('')
  const [alamat, setAlamat] = useState('')
  const [hp, setHp] = useState('')
  const [statusKeluarga, setStatusKeluarga] = useState<Hubungan | ''>('')
  const [nikah, setNikah] = useState('')
  const [baptisan, setBaptisan] = useState<'' | 'sudah' | 'belum'>('')
  const [tanggalBaptis, setTanggalBaptis] = useState('')
  const [sidi, setSidi] = useState<'' | 'sudah' | 'belum'>('')
  const [tanggalSidi, setTanggalSidi] = useState('')
  const [konfirmasi, setKonfirmasi] = useState(false)
  const [pesan, setPesan] = useState('')
  const [ok, setOk] = useState(false)

  function isiDari(json: Pandangan) {
    setData(json)
    setPilihan(json.diri.kepalaKeluarga)
    setNama(json.diri.namaLengkap)
    setPanggilan(json.diri.namaPanggilan)
    setPekerjaan(json.diri.pekerjaan)
    setStatus(json.diri.klasifikasi)
    setKelompok(json.diri.kelompok)
    setKelamin(json.diri.jenisKelamin ?? '')
    setTempat(json.diri.tempatLahir)
    setLahir(json.diri.tanggalLahir)
    setAlamat(json.diri.alamat)
    setHp(json.diri.noHp)
    setStatusKeluarga(json.diri.statusDalamKeluarga ?? '')
    setNikah(json.diri.statusPernikahan)
    setBaptisan(json.diri.baptisan === null ? '' : json.diri.baptisan ? 'sudah' : 'belum')
    setTanggalBaptis(json.diri.tanggalBaptis ?? '')
    setSidi(json.diri.sidi === null ? '' : json.diri.sidi ? 'sudah' : 'belum')
    setTanggalSidi(json.diri.tanggalSidi ?? '')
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

  async function simpan(event: FormEvent) {
    event.preventDefault()
    if (!data || !pilihan || !kelamin) return
    setPesan('')
    setOk(false)
    if (data.diri.kepalaKeluarga === 'ya' && pilihan === 'tidak' && !konfirmasi) {
      setPesan('Centang konfirmasi bila daftar keluarga boleh dihapus.')
      return
    }
    const anggota = pilihan === 'ya' ? badanAnggota(barisDariPandangan(data)) : []
    const res = await fetch('/layanan/jemaat/saya', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        kepalaKeluarga: pilihan,
        konfirmasiHapusKeluarga: konfirmasi,
        namaLengkap: nama,
        namaPanggilan: panggilan,
        pekerjaan,
        klasifikasi: status,
        kelompok,
        jenisKelamin: kelamin,
        tempatLahir: tempat,
        tanggalLahir: lahir,
        alamat,
        noHp: hp,
        statusDalamKeluarga: pilihan === 'tidak' && statusKeluarga ? statusKeluarga : null,
        statusPernikahan: nikah,
        baptisan: baptisan === '' ? null : baptisan === 'sudah',
        tanggalBaptis: tanggalBaptis || null,
        sidi: sidi === '' ? null : sidi === 'sudah',
        tanggalSidi: tanggalSidi || null,
        anggotaKeluarga: anggota,
      }),
    })
    const json = (await res.json()) as Pandangan & { pesan?: string }
    if (!res.ok) {
      setPesan(json.pesan ?? 'Isian belum bisa disimpan.')
      return
    }
    setOk(true)
    setKonfirmasi(false)
    isiDari(json)
  }

  if (!data) return <p className="text-sm text-lembut">Memuat identitas…</p>

  return (
    <form onSubmit={simpan} className="grid gap-8">
      <JudulHalaman judul="Identitas" />
      <p className="max-w-[42ch] text-sm leading-6 text-lembut">Isi data diri Anda. Keluarga dikelola di halaman terpisah.</p>

      <section className="grid gap-4 border border-garis bg-kartu p-4 sm:grid-cols-2 sm:p-5">
        <LabelBidang label="Nama lengkap">
          <input className={kelasBidang} value={nama} onChange={(e) => setNama(e.target.value)} required />
        </LabelBidang>
        <LabelBidang label="Nama panggilan">
          <input className={kelasBidang} value={panggilan} onChange={(e) => setPanggilan(e.target.value)} />
        </LabelBidang>
        <LabelBidang label="Pekerjaan">
          <input className={kelasBidang} value={pekerjaan} onChange={(e) => setPekerjaan(e.target.value)} />
        </LabelBidang>
        <LabelBidang label="Status">
          <select className={kelasBidang} value={status} onChange={(e) => setStatus(e.target.value as StatusJemaat)}>
            {Object.entries(statusLabel).map(([nilai, label]) => (
              <option key={nilai} value={nilai}>
                {label}
              </option>
            ))}
          </select>
        </LabelBidang>
        <LabelBidang label="Nomor jemaat GKJ">
          <input className={`${kelasBidang} bg-mori text-lembut`} value={data.diri.nomorAnggota} readOnly />
        </LabelBidang>
        <LabelBidang label="Kelompok gereja">
          <input className={kelasBidang} value={kelompok} onChange={(e) => setKelompok(e.target.value)} />
        </LabelBidang>
      </section>

      <fieldset className="grid gap-3">
        <legend className="text-lg font-semibold">Apakah Anda kepala keluarga?</legend>
        <div className="flex gap-3">
          {(['ya', 'tidak'] as const).map((nilai) => (
            <button
              key={nilai}
              type="button"
              onClick={() => setPilihan(nilai)}
              className={`rounded-md px-4 py-3 text-sm font-semibold ${
                pilihan === nilai ? 'bg-cokelat text-kertas' : 'border border-garis bg-kartu'
              }`}
            >
              {nilai === 'ya' ? 'Ya' : 'Tidak'}
            </button>
          ))}
        </div>
      </fieldset>

      {pilihan ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <LabelBidang label="Jenis kelamin">
            <select className={kelasBidang} value={kelamin} onChange={(e) => setKelamin(e.target.value as Kelamin)} required>
              <option value="">Pilih</option>
              <option value="laki-laki">Laki-laki</option>
              <option value="perempuan">Perempuan</option>
            </select>
          </LabelBidang>
          <LabelBidang label="Tempat lahir">
            <input className={kelasBidang} value={tempat} onChange={(e) => setTempat(e.target.value)} />
          </LabelBidang>
          <LabelBidang label="Tanggal lahir">
            <input className={kelasBidang} type="date" value={lahir} onChange={(e) => setLahir(e.target.value)} required />
          </LabelBidang>
          <LabelBidang label="Alamat">
            <input className={kelasBidang} value={alamat} onChange={(e) => setAlamat(e.target.value)} />
          </LabelBidang>
          <LabelBidang label="Nomor HP">
            <input className={kelasBidang} value={hp} onChange={(e) => setHp(e.target.value)} />
          </LabelBidang>
          {pilihan === 'tidak' ? (
            <LabelBidang label="Status dalam keluarga">
              <select className={kelasBidang} value={statusKeluarga} onChange={(e) => setStatusKeluarga(e.target.value as Hubungan)}>
                <option value="">Pilih</option>
                {Object.entries(hubunganLabel).map(([nilai, label]) => (
                  <option key={nilai} value={nilai}>
                    {label}
                  </option>
                ))}
              </select>
            </LabelBidang>
          ) : (
            <LabelBidang label="Status pernikahan">
              <input className={kelasBidang} value={nikah} onChange={(e) => setNikah(e.target.value)} />
            </LabelBidang>
          )}
          <LabelBidang label="Baptisan">
            <select className={kelasBidang} value={baptisan} onChange={(e) => setBaptisan(e.target.value as '' | 'sudah' | 'belum')}>
              <option value="">Belum diisi</option>
              <option value="sudah">Sudah</option>
              <option value="belum">Belum</option>
            </select>
          </LabelBidang>
          <LabelBidang label="Tanggal baptis">
            <input className={kelasBidang} type="date" value={tanggalBaptis} onChange={(e) => setTanggalBaptis(e.target.value)} />
          </LabelBidang>
          <LabelBidang label="Sidi">
            <select className={kelasBidang} value={sidi} onChange={(e) => setSidi(e.target.value as '' | 'sudah' | 'belum')}>
              <option value="">Belum diisi</option>
              <option value="sudah">Sudah</option>
              <option value="belum">Belum</option>
            </select>
          </LabelBidang>
          <LabelBidang label="Tanggal sidi">
            <input className={kelasBidang} type="date" value={tanggalSidi} onChange={(e) => setTanggalSidi(e.target.value)} />
          </LabelBidang>
        </div>
      ) : null}

      {data.diri.kepalaKeluarga === 'ya' && pilihan === 'tidak' ? (
        <label className="flex gap-2 text-sm">
          <input type="checkbox" checked={konfirmasi} onChange={(e) => setKonfirmasi(e.target.checked)} />
          Saya mengerti daftar keluarga pada isian ini akan terhapus.
        </label>
      ) : null}

      {pesan ? (
        <p className={kelasGalat} role="alert">
          {pesan}
        </p>
      ) : null}
      {ok ? <p className="text-sm font-semibold text-cokelat">Data tersimpan.</p> : null}
      <button className={`${kelasTombol} justify-self-start`} type="submit" disabled={!pilihan}>
        Simpan identitas
      </button>
    </form>
  )
}
