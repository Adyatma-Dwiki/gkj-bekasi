import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Pita } from '@/components/Lembar'
import { ambil, tanggalPanjang } from '@/lib/api'
import { bagianTanggal, butirPokok, ukuranBerkas, urlPdf, warnaMasa, type SatuWarta } from '@/lib/warta'

export async function generateMetadata({ params }: { params: Promise<{ tanggal: string }> }): Promise<Metadata> {
  const { tanggal } = await params
  const warta = await ambil<SatuWarta>(`/v1/warta/${tanggal}`)
  return { title: warta ? `Warta ${tanggalPanjang(warta.tanggal)}` : 'Warta jemaat' }
}

export default async function Baca({ params }: { params: Promise<{ tanggal: string }> }) {
  const { tanggal } = await params
  const warta = await ambil<SatuWarta>(`/v1/warta/${tanggal}`)
  if (!warta) notFound()
  const { masa, gaya } = warnaMasa(warta.tanggal)
  const t = bagianTanggal(warta.tanggal)
  const pokok = butirPokok(warta.pokok)
  const pdf = urlPdf(warta.tanggal)

  return (
    <div style={gaya} className="lebar-penuh">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-10 sm:px-8 md:py-14 lg:grid-cols-12 lg:gap-12">
        <aside className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
          <Link href={`/warta?tahun=${t.tahun}`} className="text-sm font-semibold text-lembut no-underline hover:text-tinta hover:underline">
            Arsip warta {t.tahun}
          </Link>
          <div className="relative mt-6 border-t-4 border-masa pt-6">
            <Pita className="-top-1 right-0 h-20 w-6" />
            <p className="flex items-end gap-4 pr-10">
              <span className="font-judul text-8xl font-extrabold leading-[0.8] tracking-[-0.05em] tabular-nums">{t.tanggal}</span>
              <span className="pb-1 text-sm leading-5">
                <span className="block font-semibold">
                  {t.hari}, {t.bulan} {t.tahun}
                </span>
                <span className="block font-semibold text-masa-tinta">{masa.nama}</span>
              </span>
            </p>
            <h1 className="mt-6 text-3xl leading-tight sm:text-4xl">{warta.tema}</h1>
            {warta.bacaan ? (
              <p className="mt-3 leading-7">
                <span className="text-lembut">Bacaan </span>
                <span className="font-semibold text-masa-tinta">{warta.bacaan}</span>
              </p>
            ) : null}
          </div>

          {pokok.length > 0 ? (
            <div className="mt-8">
              <h2 className="text-base font-bold">Di dalam lembar ini</h2>
              <ul className="mt-3 grid gap-2 text-[15px] leading-6">
                {pokok.map((butir) => (
                  <li key={butir} className="flex gap-3">
                    <span aria-hidden className="mt-2.5 block h-1.5 w-1.5 shrink-0 rounded-full bg-masa" />
                    {butir}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {warta.ukuran > 0 ? (
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a href={pdf} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center rounded-full bg-masa px-6 text-[15px] font-semibold text-masa-teks no-underline hover:brightness-110">
                Buka PDF di tab baru
              </a>
              <a href={pdf} download className="border-b-2 border-masa pb-0.5 text-sm font-semibold text-tinta no-underline">
                Unduh ({ukuranBerkas(warta.ukuran)})
              </a>
            </div>
          ) : null}

          <nav aria-label="Warta lain" className="mt-10 grid grid-cols-2 gap-4 border-t border-garis pt-5 text-sm">
            {warta.sebelumnya ? (
              <Link href={`/warta/${warta.sebelumnya}`} className="no-underline hover:underline">
                <span className="block text-lembut">Minggu sebelumnya</span>
                <span className="block font-semibold text-tinta">{tanggalPendek(warta.sebelumnya)}</span>
              </Link>
            ) : (
              <span />
            )}
            {warta.berikutnya ? (
              <Link href={`/warta/${warta.berikutnya}`} className="text-right no-underline hover:underline">
                <span className="block text-lembut">Minggu berikutnya</span>
                <span className="block font-semibold text-tinta">{tanggalPendek(warta.berikutnya)}</span>
              </Link>
            ) : null}
          </nav>
        </aside>

        <section className="lg:col-span-8" aria-label="Isi warta">
          {warta.ukuran > 0 ? (
            <div className="bg-nila p-2 shadow-[0_30px_60px_-40px_rgba(31,42,68,0.7)] sm:p-3">
              <object data={`${pdf}#view=FitH`} type="application/pdf" aria-label={`PDF warta ${tanggalPanjang(warta.tanggal)}`} className="block h-[75svh] min-h-[480px] w-full bg-white lg:h-[calc(100svh-8rem)]">
                <div className="grid h-full place-content-center gap-4 bg-kertas p-8 text-center">
                  <p className="text-lg font-bold">Peramban ini tidak menampilkan PDF di dalam halaman.</p>
                  <p className="text-lembut">Buka PDF-nya langsung untuk membaca warta.</p>
                  <a href={pdf} className="mx-auto inline-flex min-h-12 items-center rounded-full bg-masa px-6 text-[15px] font-semibold text-masa-teks no-underline">
                    Buka PDF ({ukuranBerkas(warta.ukuran)})
                  </a>
                </div>
              </object>
            </div>
          ) : (
            <p className="border-l-4 border-masa bg-kartu px-6 py-8 text-lg">PDF warta ini belum diunggah.</p>
          )}
        </section>
      </div>
    </div>
  )
}

function tanggalPendek(iso: string) {
  const t = bagianTanggal(iso)
  return `${t.tanggal} ${t.bulan} ${t.tahun}`
}
