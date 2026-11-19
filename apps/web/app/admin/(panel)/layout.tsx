import { cookies } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation'

const API = process.env.API_URL ?? 'http://127.0.0.1:4000'

export const metadata = { robots: { index: false, follow: false } }

export default async function Panel({ children }: { children: React.ReactNode }) {
  const token = (await cookies()).get('gkj_staf')?.value
  if (!token) redirect('/admin/masuk')
  const res = await fetch(`${API}/v1/auth/saya`, {
    headers: { cookie: `gkj_staf=${token}` },
    cache: 'no-store',
  })
  if (!res.ok) redirect('/admin/masuk')
  const saya = (await res.json()) as { nama: string; peran: 'admin' | 'editor' }
  const tautan = [
    ['/admin', 'Ringkasan'],
    ['/admin/renungan', 'Renungan'],
    ['/admin/warta', 'Warta'],
    ['/admin/jadwal', 'Jadwal'],
    ['/admin/halaman', 'Halaman'],
    ...(saya.peran === 'admin' ? [['/admin/jemaat', 'Jemaat'], ['/admin/pengguna', 'Pengguna']] : []),
  ]
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-lembut">Panel pengurus · {saya.nama} · {saya.peran}</p>
        <form action={keluar}>
          <button className="text-sm text-cokelat">Keluar</button>
        </form>
      </div>
      <nav className="mb-6 flex flex-wrap gap-4 text-sm">
        {tautan.map(([href, label]) => (
          <Link key={href} href={href}>{label}</Link>
        ))}
      </nav>
      {children}
    </div>
  )
}

async function keluar() {
  'use server'
  const { cookies } = await import('next/headers')
  ;(await cookies()).delete('gkj_staf')
  redirect('/admin/masuk')
}
