import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { CangkangPanel } from '@/components/admin/Cangkang'
import { tautanUntuk, type PeranStaf } from '@/components/admin/nav'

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
  const saya = (await res.json()) as { nama: string; peran: PeranStaf }
  return (
    <CangkangPanel
      nama={saya.nama}
      peran={saya.peran}
      tautan={tautanUntuk(saya.peran)}
      keluar={
        <form action={keluar}>
          <button className="text-sm font-semibold text-cokelat">Keluar</button>
        </form>
      }
    >
      {children}
    </CangkangPanel>
  )
}

async function keluar() {
  'use server'
  const { cookies } = await import('next/headers')
  ;(await cookies()).delete('gkj_staf')
  redirect('/admin/masuk')
}
