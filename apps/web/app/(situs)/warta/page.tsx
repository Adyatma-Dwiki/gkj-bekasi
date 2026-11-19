import type { Metadata } from 'next'
import Link from 'next/link'
import { tanggalWib } from '@gkj/shared'
import { Lembar } from '@/components/Lembar'
import { Sampul } from '@/components/Sampul'
import { ambil } from '@/lib/api'
import { foto } from '@/lib/foto'
import { bagianTanggal, warnaMasa, type DaftarWarta, type Warta } from '@/lib/warta'

export const metadata: Metadata = { title: 'Warta jemaat' }

function perBulan(daftar: Warta[]) {
  const kelompok = new Map<string, Warta[]>()
  for (const warta of daftar) {
    const kunci = warta.tanggal.slice(0, 7)
    kelompok.set(kunci, [...(kelompok.get(kunci) ?? []), warta])
  }
  return [...kelompok.entries()]
}

function mingguIni(tanggal: string) {
  const hariIni = Date.parse(`${tanggalWib()}T00:00:00Z`)
  const minggu = Date.parse(`${tanggal}T00:00:00Z`)
  return minggu >= hariIni - 6 * 86_400_000
}

export default async function Arsip({ searchParams }: { searchParams: Promise<{ tahun?: string }> }) {
  const tahun = (await searchParams).tahun
  const data = await ambil<DaftarWarta>(`/v1/warta${tahun && /^\d{4}$/.test(tahun) ? `?tahun=${tahun}` : ''}`)
  const terbaru = data?.terbaru ?? null
  const bulan = perBulan(data?.daftar ?? [])

  return (
    <div className="lebar-penuh">
      <Sampul judul="Warta jemaat" gambar={foto.ibadah} keterangan="Lembar warta yang dibagikan setiap ibadah Minggu" />

      <section className="mx-auto max-w-6xl px-5 pt-16 sm:px-8 md:pt-20">
        {terbaru ? (
          <Lembar warta={terbaru} judul={mingguIni(terbaru.tanggal) ? 'Warta Minggu ini' : 'Warta terakhir yang terbit'} />
        ) : (
          <div className="border-l-4 border-masa bg-kartu px-6 py-8">
            <p className="text-2xl font-bold">Warta Minggu ini belum terbit.</p>
            <p className="mt-2 max-w-xl leading-7 text-lembut">Sekretariat mengunggah warta menjelang ibadah Minggu. Jadwal ibadah tetap bisa dilihat di halaman event gereja.</p>
            <Link href="/jadwal" className="mt-5 inline-block border-b-2 border-masa pb-0.5 text-sm font-semibold text-tinta no-underline">
              Lihat jadwal ibadah
            </Link>
          </div>
        )}
      </section>

      {data && data.tahunAda.length > 0 ? (
        <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-20" aria-labelledby="judul-arsip">
          <div className="flex flex-wrap items-end justify-between gap-6 border-b border-garis pb-5">
            <h2 id="judul-arsip" className="text-4xl font-extrabold tracking-[-0.035em] sm:text-5xl">
              Arsip {data.tahun}
            </h2>
            <nav aria-label="Pilih tahun" className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
              {data.tahunAda.map((satu) => (
                <Link
                  key={satu}
                  href={`/warta?tahun=${satu}`}
                  aria-current={satu === data.tahun ? 'page' : undefined}
                  className={`border-b-2 py-1 tabular-nums no-underline ${satu === data.tahun ? 'border-masa text-tinta' : 'border-transparent text-lembut hover:text-tinta'}`}
                >
                  {satu}
                </Link>
              ))}
            </nav>
          </div>

          {bulan.length === 0 ? <p className="py-8 text-lembut">Belum ada warta yang terbit pada tahun ini.</p> : null}

          <div className="mt-4">
            {bulan.map(([kunci, isi]) => (
              <div key={kunci} className="grid gap-2 border-b border-garis py-6 md:grid-cols-[10rem_1fr] md:gap-8">
                <h3 className="pt-3 text-lg font-bold capitalize">{bagianTanggal(`${kunci}-01`).bulan}</h3>
                <ul>
                  {isi.map((warta) => (
                    <BarisArsip key={warta.tanggal} warta={warta} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <div className="pb-20" />
      )}
    </div>
  )
}

function BarisArsip({ warta }: { warta: Warta }) {
  const { masa, gaya } = warnaMasa(warta.tanggal)
  const t = bagianTanggal(warta.tanggal)
  return (
    <li style={gaya}>
      <Link
        href={`/warta/${warta.tanggal}`}
        className="group grid grid-cols-[0.375rem_3.25rem_1fr] items-stretch gap-x-4 rounded-sm py-3 no-underline hover:bg-kartu sm:grid-cols-[0.375rem_3.5rem_1fr_auto]"
      >
        <span aria-hidden className="row-span-2 rounded-full bg-masa sm:row-span-1" />
        <span className="font-judul text-3xl font-extrabold leading-none tracking-tight text-tinta tabular-nums">{t.tanggal}</span>
        <span className="min-w-0">
          <span className="block text-lg font-bold leading-snug text-tinta group-hover:underline">{warta.tema}</span>
          {warta.bacaan ? <span className="mt-0.5 block truncate text-sm text-lembut">{warta.bacaan}</span> : null}
        </span>
        <span className="col-start-3 text-sm font-semibold text-masa-tinta sm:col-start-auto sm:self-center sm:text-right">{masa.nama}</span>
      </Link>
    </li>
  )
}
