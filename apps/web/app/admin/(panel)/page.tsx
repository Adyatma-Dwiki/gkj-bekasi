import Link from 'next/link'
import { cookies } from 'next/headers'
import { formatTanggalId, tanggalWib } from '@gkj/shared'
import { tautanUntuk, type PeranStaf } from '@/components/admin/nav'

const API = process.env.API_URL ?? 'http://127.0.0.1:4000'

type RenunganHari = { renungan: { judul: string } | null }
type JadwalHari = { berlangsung?: unknown[] }

export default async function Ringkasan() {
  const token = (await cookies()).get('gkj_staf')?.value ?? ''
  const header = { cookie: `gkj_staf=${token}` }
  const [renunganRes, jadwalRes, sayaRes] = await Promise.all([
    fetch(`${API}/v1/renungan/hari-ini`, { cache: 'no-store' }),
    fetch(`${API}/v1/jadwal/hari-ini`, { headers: header, cache: 'no-store' }),
    fetch(`${API}/v1/auth/saya`, { headers: header, cache: 'no-store' }),
  ])
  const renungan = (renunganRes.ok ? await renunganRes.json() : { renungan: null }) as RenunganHari
  const jadwal = (jadwalRes.ok ? await jadwalRes.json() : { berlangsung: [] }) as JadwalHari
  const saya = (sayaRes.ok ? await sayaRes.json() : { peran: 'editor' }) as { peran: PeranStaf }
  const jumlah = jadwal.berlangsung?.length ?? 0
  const kerja = tautanUntuk(saya.peran).filter((item) => item.href !== '/admin')

  return (
    <div className="grid gap-10">
      <header>
        <h1 className="font-judul text-4xl font-bold tracking-tight text-nila-dalam">Hari ini</h1>
        <p className="mt-2 text-lembut">{formatTanggalId(tanggalWib())}</p>
      </header>
      <section className="grid border border-garis bg-kartu sm:grid-cols-2 sm:divide-x sm:divide-garis">
        <article className="p-5">
          <h2 className="font-judul text-xl text-nila-dalam">Renungan</h2>
          <p className="mt-3 max-w-[36ch] text-sm leading-6">
            {renungan.renungan ? renungan.renungan.judul : 'Renungan hari ini belum terbit.'}
          </p>
          <Link href="/admin/renungan" className="mt-4 inline-block text-sm font-semibold text-cokelat no-underline">
            Kelola renungan
          </Link>
        </article>
        <article className="border-t border-garis p-5 sm:border-t-0">
          <h2 className="font-judul text-xl text-nila-dalam">Kegiatan berlangsung</h2>
          <p className="mt-3 font-judul text-5xl font-bold tabular-nums tracking-tight text-nila-dalam">{jumlah}</p>
          <Link href="/admin/jadwal" className="mt-4 inline-block text-sm font-semibold text-cokelat no-underline">
            Kelola jadwal
          </Link>
        </article>
      </section>
      <section>
        <h2 className="font-judul text-xl text-nila-dalam">Lanjut kerja</h2>
        <ul className="mt-3 divide-y divide-garis border-y border-garis">
          {kerja.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="block py-3 text-sm font-semibold text-tinta no-underline hover:text-cokelat">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
