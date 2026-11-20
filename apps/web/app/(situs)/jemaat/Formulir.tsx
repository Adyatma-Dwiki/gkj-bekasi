'use client'

import { FormEvent, useEffect, useState } from 'react'

type Hubungan = 'pasangan' | 'anak' | 'orangtua' | 'lain'
type Kelamin = 'laki-laki' | 'perempuan'
type StatusJemaat = 'warga' | 'titipan' | 'tamu' | 'calon'

const statusLabel: Record<StatusJemaat, string> = {
  warga: 'Warga',
  titipan: 'Titipan',
  tamu: 'Tamu',
  calon: 'Calon',
}

type Baris = {
  id?: string
  nomorAnggota: string
  hubungan: Hubungan
  namaLengkap: string
  jenisKelamin: Kelamin | ''
  tempatLahir: string
  tanggalLahir: string
  menunggu: boolean
}

type Pandangan = {
  diri: {
    kepalaKeluarga: 'ya' | 'tidak' | null
    nomorAnggota: string
    namaLengkap: string
    namaPanggilan: string
    pekerjaan: string
    klasifikasi: StatusJemaat
    kelompok: string
    jenisKelamin: Kelamin | null
    tempatLahir: string
    tanggalLahir: string
    alamat: string
    noHp: string
    statusDalamKeluarga: Hubungan | null
    statusPernikahan: string
    baptisan: boolean | null
    tanggalBaptis: string | null
    sidi: boolean | null
    tanggalSidi: string | null
  }
  lembar: null | {
    kepala: { nomorAnggota: string; namaLengkap: string; alamat: string }
    anggota: Array<{
      hubunganId: string
      hubungan: Hubungan
      nomorAnggota: string | null
      namaLengkap: string
      jenisKelamin: Kelamin | null
      tempatLahir: string
      tanggalLahir: string | null
    }>
  }
  permintaanMasuk: Array<{ hubunganId: string; nomorKepala: string; hubungan: Hubungan }>
  permintaanKeluar: Array<{ hubunganId: string; nomorAnggota: string; hubungan: Hubungan }>
}

const hubunganLabel: Record<Hubungan, string> = {
  pasangan: 'Pasangan',
  anak: 'Anak',
  orangtua: 'Orang tua',
  lain: 'Lain',
}

function barisKosong(): Baris {
  return {
    nomorAnggota: '',
    hubungan: 'anak',
    namaLengkap: '',
    jenisKelamin: '',
    tempatLahir: '',
    tanggalLahir: '',
    menunggu: false,
  }
}

export function Formulir() {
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
  const [anggota, setAnggota] = useState<Baris[]>([])
  const [konfirmasi, setKonfirmasi] = useState(false)
  const [pesan, setPesan] = useState('')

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
    const dariLembar = (json.lembar?.anggota ?? []).map((item) => ({
      id: item.hubunganId,
      nomorAnggota: item.nomorAnggota ?? '',
      hubungan: item.hubungan,
      namaLengkap: item.namaLengkap,
      jenisKelamin: item.jenisKelamin ?? ('' as const),
      tempatLahir: item.tempatLahir,
      tanggalLahir: item.tanggalLahir ?? '',
      menunggu: false,
    }))
    const sudah = new Set(dariLembar.map((item) => item.id))
    const tunggu = json.permintaanKeluar
      .filter((item) => !sudah.has(item.hubunganId))
      .map((item) => ({ ...barisKosong(), id: item.hubunganId, nomorAnggota: item.nomorAnggota, hubungan: item.hubungan, menunggu: true }))
    setAnggota([...dariLembar, ...tunggu])
  }

  async function muat() {
    const res = await fetch('/layanan/jemaat/saya')
    if (res.status === 401) {
      window.location.href = '/jemaat/masuk'
      return
    }
    isiDari((await res.json()) as Pandangan)
  }

  useEffect(() => {
    void muat()
  }, [])

  async function simpan(event: FormEvent) {
    event.preventDefault()
    if (!pilihan || !kelamin) return
    if (data?.diri.kepalaKeluarga === 'ya' && pilihan === 'tidak' && !konfirmasi) {
      setPesan('Centang konfirmasi bila daftar keluarga boleh dihapus.')
      return
    }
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
        anggotaKeluarga: pilihan === 'ya'
          ? anggota.map((item) => ({
              id: item.id,
              nomorAnggota: item.nomorAnggota,
              hubungan: item.hubungan,
              namaLengkap: item.namaLengkap,
              jenisKelamin: item.jenisKelamin || null,
              tempatLahir: item.tempatLahir,
              tanggalLahir: item.tanggalLahir || null,
            }))
          : [],
      }),
    })
    const json = (await res.json()) as Pandangan & { pesan?: string }
    if (!res.ok) {
      setPesan(json.pesan ?? 'Isian belum bisa disimpan.')
      return
    }
    setPesan('Data tersimpan.')
    setKonfirmasi(false)
    isiDari(json)
  }

  async function jawab(id: string, setuju: boolean) {
    const res = await fetch(`/layanan/jemaat/hubungan/${id}/${setuju ? 'setujui' : 'tolak'}`, { method: 'POST' })
    const json = (await res.json()) as Pandangan & { pesan?: string }
    if (!res.ok) {
      setPesan(json.pesan ?? 'Permintaan tidak dapat dijawab.')
      return
    }
    isiDari(json)
  }

  async function keluar() {
    await fetch('/layanan/jemaat/keluar', { method: 'POST' })
    window.location.href = '/jemaat/masuk'
  }

  if (!data) return <p>Memuat data...</p>

  return (
    <form onSubmit={simpan} className="grid max-w-3xl gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-tinta">Data jemaat</h1>
          <p className="mt-1 max-w-md text-sm leading-6 text-lembut">Isi identitas Anda, lalu daftarkan anggota keluarga bila Anda kepala keluarga.</p>
        </div>
        <button type="button" onClick={keluar} className="text-sm text-masa-tinta">Keluar</button>
      </div>
      {data.permintaanMasuk.map((item) => (
        <div key={item.hubunganId} className="rounded-md border border-garis bg-kartu p-4">
          <p>Nomor {item.nomorKepala} menyatakan Anda sebagai {hubunganLabel[item.hubungan].toLowerCase()}.</p>
          <div className="mt-3 flex gap-3">
            <button type="button" className="rounded-md bg-masa px-3 py-2 text-masa-teks" onClick={() => jawab(item.hubunganId, true)}>Setujui</button>
            <button type="button" className="rounded-md border border-garis px-3 py-2" onClick={() => jawab(item.hubunganId, false)}>Tolak</button>
          </div>
        </div>
      ))}
      {data.lembar && data.diri.kepalaKeluarga !== 'ya' ? (
        <section className="rounded-md border border-garis bg-kartu p-4">
          <h2 className="font-semibold text-masa-tinta">Keluarga {data.lembar.kepala.namaLengkap || data.lembar.kepala.nomorAnggota}</h2>
          <p className="text-sm text-lembut">{data.lembar.kepala.alamat}</p>
          <ul className="mt-2">
            {data.lembar.anggota.map((item) => (
              <li key={item.hubunganId}>{hubunganLabel[item.hubungan]}: {item.namaLengkap || item.nomorAnggota}</li>
            ))}
          </ul>
        </section>
      ) : null}
      <section className="grid gap-4 border border-garis bg-kartu p-4 sm:grid-cols-2 sm:p-5">
        <Label teks="Nama lengkap"><input className={bidang} value={nama} onChange={(e) => setNama(e.target.value)} required /></Label>
        <Label teks="Nama panggilan"><input className={bidang} value={panggilan} onChange={(e) => setPanggilan(e.target.value)} /></Label>
        <Label teks="Pekerjaan"><input className={bidang} value={pekerjaan} onChange={(e) => setPekerjaan(e.target.value)} /></Label>
        <Label teks="Status">
          <select className={bidang} value={status} onChange={(e) => setStatus(e.target.value as StatusJemaat)}>
            {Object.entries(statusLabel).map(([nilai, label]) => <option key={nilai} value={nilai}>{label}</option>)}
          </select>
        </Label>
        <Label teks="Nomor jemaat GKJ"><input className={`${bidang} bg-mori text-lembut`} value={data.diri.nomorAnggota} readOnly /></Label>
        <Label teks="Kelompok gereja"><input className={bidang} value={kelompok} onChange={(e) => setKelompok(e.target.value)} /></Label>
      </section>
      <fieldset className="grid gap-3">
        <legend className="text-lg font-semibold">Apakah Anda kepala keluarga?</legend>
        <div className="flex gap-3">
          {(['ya', 'tidak'] as const).map((nilai) => (
            <button
              key={nilai}
              type="button"
              onClick={() => setPilihan(nilai)}
              className={`rounded-md px-4 py-3 ${pilihan === nilai ? 'bg-masa text-masa-teks' : 'border border-garis bg-kartu'}`}
            >
              {nilai === 'ya' ? 'Ya' : 'Tidak'}
            </button>
          ))}
        </div>
      </fieldset>
      {pilihan ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <Label teks="Jenis kelamin">
              <select className={bidang} value={kelamin} onChange={(e) => setKelamin(e.target.value as Kelamin)} required>
                <option value="">Pilih</option>
                <option value="laki-laki">Laki-laki</option>
                <option value="perempuan">Perempuan</option>
              </select>
            </Label>
            <Label teks="Tempat lahir"><input className={bidang} value={tempat} onChange={(e) => setTempat(e.target.value)} /></Label>
            <Label teks="Tanggal lahir"><input className={bidang} type="date" value={lahir} onChange={(e) => setLahir(e.target.value)} required /></Label>
            <Label teks="Alamat"><input className={bidang} value={alamat} onChange={(e) => setAlamat(e.target.value)} /></Label>
            <Label teks="Nomor HP"><input className={bidang} value={hp} onChange={(e) => setHp(e.target.value)} /></Label>
            {pilihan === 'tidak' ? (
              <Label teks="Status dalam keluarga">
                <select className={bidang} value={statusKeluarga} onChange={(e) => setStatusKeluarga(e.target.value as Hubungan)}>
                  <option value="">Pilih</option>
                  {Object.entries(hubunganLabel).map(([nilai, label]) => <option key={nilai} value={nilai}>{label}</option>)}
                </select>
              </Label>
            ) : (
              <Label teks="Status pernikahan"><input className={bidang} value={nikah} onChange={(e) => setNikah(e.target.value)} /></Label>
            )}
            <Label teks="Baptisan">
              <select className={bidang} value={baptisan} onChange={(e) => setBaptisan(e.target.value as '' | 'sudah' | 'belum')}>
                <option value="">Belum diisi</option>
                <option value="sudah">Sudah</option>
                <option value="belum">Belum</option>
              </select>
            </Label>
            <Label teks="Tanggal baptis"><input className={bidang} type="date" value={tanggalBaptis} onChange={(e) => setTanggalBaptis(e.target.value)} /></Label>
            <Label teks="Sidi">
              <select className={bidang} value={sidi} onChange={(e) => setSidi(e.target.value as '' | 'sudah' | 'belum')}>
                <option value="">Belum diisi</option>
                <option value="sudah">Sudah</option>
                <option value="belum">Belum</option>
              </select>
            </Label>
            <Label teks="Tanggal sidi"><input className={bidang} type="date" value={tanggalSidi} onChange={(e) => setTanggalSidi(e.target.value)} /></Label>
          </div>
          {pilihan === 'ya' ? (
            <section className="grid gap-3">
              <h2 className="text-xl text-masa-tinta">Anggota keluarga</h2>
              <p className="text-sm text-lembut">Cantumkan nomor jemaat bila anggota itu sudah punya akun. Jika belum, isi namanya.</p>
              {anggota.map((item, indeks) => (
                <div key={item.id ?? indeks} className="grid gap-2 rounded-md border border-garis bg-kartu p-3 sm:grid-cols-2">
                  <Label teks="Nomor anggota, bila ada">
                    <input className={bidang} value={item.nomorAnggota} disabled={Boolean(item.id)} onChange={(e) => ubah(indeks, { nomorAnggota: e.target.value })} />
                  </Label>
                  <Label teks="Hubungan">
                    <select className={bidang} value={item.hubungan} onChange={(e) => ubah(indeks, { hubungan: e.target.value as Hubungan })}>
                      {Object.entries(hubunganLabel).map(([nilai, label]) => <option key={nilai} value={nilai}>{label}</option>)}
                    </select>
                  </Label>
                  {item.menunggu || item.nomorAnggota ? (
                    <p className="text-sm text-lembut sm:col-span-2">
                      {item.menunggu ? `Menunggu persetujuan nomor ${item.nomorAnggota}. Data pribadi belum terlihat.` : item.namaLengkap || 'Terhubung'}
                    </p>
                  ) : (
                    <>
                      <Label teks="Nama"><input className={bidang} value={item.namaLengkap} onChange={(e) => ubah(indeks, { namaLengkap: e.target.value })} /></Label>
                      <Label teks="Tanggal lahir"><input className={bidang} type="date" value={item.tanggalLahir} onChange={(e) => ubah(indeks, { tanggalLahir: e.target.value })} /></Label>
                    </>
                  )}
                  <button type="button" className="text-left text-sm text-masa-tinta" onClick={() => setAnggota(anggota.filter((_, i) => i !== indeks))}>Hapus dari daftar</button>
                </div>
              ))}
              <button type="button" className="justify-self-start rounded-md border border-garis px-3 py-2" onClick={() => setAnggota([...anggota, barisKosong()])}>Tambah anggota</button>
            </section>
          ) : null}
          {data.diri.kepalaKeluarga === 'ya' && pilihan === 'tidak' ? (
            <label className="flex gap-2 text-sm">
              <input type="checkbox" checked={konfirmasi} onChange={(e) => setKonfirmasi(e.target.checked)} />
              Saya mengerti daftar keluarga pada isian ini akan terhapus.
            </label>
          ) : null}
          {pesan ? <p className="text-sm">{pesan}</p> : null}
          <button className="justify-self-start rounded-md bg-masa px-4 py-3 font-semibold text-masa-teks" type="submit">Simpan</button>
        </>
      ) : null}
    </form>
  )

  function ubah(indeks: number, ganti: Partial<Baris>) {
    setAnggota(anggota.map((item, i) => (i === indeks ? { ...item, ...ganti } : item)))
  }
}

const bidang = 'rounded-md border border-garis bg-white px-3 py-2'

function Label({ teks, children }: { teks: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1 text-sm">
      {teks}
      {children}
    </label>
  )
}
