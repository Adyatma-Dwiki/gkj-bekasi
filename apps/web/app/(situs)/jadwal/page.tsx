import type { Metadata } from 'next'
import Link from 'next/link'
import { Kalender } from '@/components/Kalender'
import { Sampul } from '@/components/Sampul'
import { ambil } from '@/lib/api'
import { akhirBulan, bulanSah, geserBulan, keKalender, type JawabanJadwal } from '@/lib/bulan'
import { setFoto } from '@/lib/foto'
import { tanggalWib } from '@gkj/shared'

export const metadata: Metadata = { title: 'Event gereja' }

export default async function Jadwal({ searchParams }: { searchParams: Promise<{ bulan?: string }> }) {
  const bulan = bulanSah((await searchParams).bulan)
  const data = await ambil<JawabanJadwal>(`/v1/jadwal?dari=${bulan}-01&sampai=${akhirBulan(bulan)}`)
  const hari = keKalender(data)

  return (
    <div className="lebar-penuh">
      <Sampul judul="Event gereja" keterangan="Gereja Kristen Jawa Bekasi" gambar={setFoto.ibadah} />
      <Kalender
        key={bulan}
        bulan={bulan}
        sebelumnya={geserBulan(bulan, -1)}
        berikutnya={geserBulan(bulan, 1)}
        hari={hari}
        hariIni={tanggalWib()}
      />
      <p className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
        <Link href="/" className="border-b-2 border-masa pb-0.5 text-sm font-semibold text-tinta no-underline">Kembali ke beranda</Link>
      </p>
    </div>
  )
}
