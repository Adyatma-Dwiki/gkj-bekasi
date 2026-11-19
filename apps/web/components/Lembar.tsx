import Link from 'next/link'
import { bagianTanggal, butirPokok, ukuranBerkas, urlPdf, warnaMasa, type Warta } from '@/lib/warta'

export function Pita({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute block bg-masa [clip-path:polygon(0_0,100%_0,100%_100%,50%_82%,0_100%)] ${className}`}
    />
  )
}

export function Lembar({ warta, ringkas = false, judul }: { warta: Warta; ringkas?: boolean; judul?: string }) {
  const { masa, gaya } = warnaMasa(warta.tanggal)
  const t = bagianTanggal(warta.tanggal)
  const pokok = butirPokok(warta.pokok)

  return (
    <article style={gaya} className="relative bg-kertas text-tinta shadow-[0_30px_60px_-40px_rgba(31,42,68,0.55)] ring-1 ring-garis">
      <Pita className="-top-2 right-6 h-28 w-7 sm:right-10 sm:h-36 sm:w-9" />
      <div className={`grid gap-8 px-6 py-8 sm:px-10 sm:py-10 ${ringkas ? 'md:grid-cols-[auto_1fr] md:items-end' : 'lg:grid-cols-[auto_1fr]'}`}>
        <header className="flex items-end gap-4 pr-12 lg:flex-col lg:items-start lg:gap-2 lg:border-r lg:border-garis lg:pr-10">
          <span className="font-judul text-[clamp(4.5rem,11vw,7.5rem)] font-extrabold leading-[0.8] tracking-[-0.05em] tabular-nums">{t.tanggal}</span>
          <span className="pb-1 text-sm leading-5">
            <span className="block font-semibold">
              {t.hari}, {t.bulan} {t.tahun}
            </span>
            <span className="block font-semibold text-masa-tinta">{masa.nama}</span>
          </span>
        </header>
        <div className="min-w-0">
          <p className="text-sm text-lembut">{judul ?? 'Warta jemaat GKJ Bekasi'}</p>
          <h3 className="mt-2 max-w-2xl text-3xl leading-tight sm:text-4xl">{warta.tema}</h3>
          {warta.bacaan ? (
            <p className="mt-3 max-w-2xl leading-7">
              <span className="text-lembut">Bacaan </span>
              <span className="font-semibold text-masa-tinta">{warta.bacaan}</span>
            </p>
          ) : null}
          {!ringkas && pokok.length > 0 ? (
            <div className="mt-8 border-t border-garis pt-6">
              <h4 className="font-judul text-base font-bold">Di dalam lembar ini</h4>
              <ul className="mt-3 grid gap-x-8 gap-y-2 text-[15px] leading-6 sm:grid-cols-2">
                {pokok.map((butir) => (
                  <li key={butir} className="flex gap-3">
                    <span aria-hidden className="mt-2.5 block h-1.5 w-1.5 shrink-0 rounded-full bg-masa" />
                    {butir}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href={`/warta/${warta.tanggal}`}
              className="inline-flex min-h-12 items-center rounded-full bg-masa px-6 text-[15px] font-semibold text-masa-teks no-underline hover:brightness-110"
            >
              Baca warta
            </Link>
            {warta.ukuran > 0 ? (
              <a href={urlPdf(warta.tanggal)} download className="border-b-2 border-masa pb-0.5 text-sm font-semibold text-tinta no-underline">
                Unduh PDF ({ukuranBerkas(warta.ukuran)})
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  )
}
