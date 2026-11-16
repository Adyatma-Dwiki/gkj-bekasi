import { cookies } from 'next/headers'
import { tanggalWib } from '@gkj/shared'

const API = process.env.API_URL ?? 'http://127.0.0.1:4000'

export default async function Ringkasan() {
  const token = (await cookies()).get('gkj_staf')?.value ?? ''
  const header = { cookie: `gkj_staf=${token}` }
  const [renungan, jadwal] = await Promise.all([
    fetch(`${API}/v1/renungan/hari-ini`, { cache: 'no-store' }).then((res) => res.json()),
    fetch(`${API}/v1/jadwal/hari-ini`, { headers: header, cache: 'no-store' }).then((res) => res.json()),
  ])
  const tanggal = tanggalWib()
  return (
    <section className="grid gap-3">
      <h1 className="ayat text-3xl text-hijau-dalam">Hari ini</h1>
      <p>{tanggal}</p>
      <p>{renungan.renungan ? `Renungan terbit: ${renungan.renungan.judul}` : 'Renungan hari ini belum terbit.'}</p>
      <p>{jadwal.berlangsung?.length ?? 0} kegiatan berlangsung.</p>
    </section>
  )
}
