import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { CangkangJemaat } from '@/components/jemaat/Cangkang'
import { tautanJemaat } from '@/components/jemaat/nav'
import type { Pandangan } from '@/lib/jemaat'

const API = process.env.API_URL ?? 'http://127.0.0.1:4000'

export const metadata = { robots: { index: false, follow: false } }

export default async function PanelJemaat({ children }: { children: React.ReactNode }) {
  const token = (await cookies()).get('gkj_jemaat')?.value
  if (!token) redirect('/jemaat/masuk')
  const res = await fetch(`${API}/v1/jemaat/saya`, {
    headers: { cookie: `gkj_jemaat=${token}` },
    cache: 'no-store',
  })
  if (!res.ok) redirect('/jemaat/masuk')
  const saya = (await res.json()) as Pandangan
  return (
    <CangkangJemaat
      nama={saya.diri.namaLengkap || saya.diri.namaPanggilan}
      nomor={saya.diri.nomorAnggota}
      tautan={tautanJemaat}
      keluar={
        <form action={keluar}>
          <button className="text-sm font-semibold text-cokelat">Keluar</button>
        </form>
      }
    >
      {children}
    </CangkangJemaat>
  )
}

async function keluar() {
  'use server'
  const { cookies } = await import('next/headers')
  ;(await cookies()).delete('gkj_jemaat')
  redirect('/jemaat/masuk')
}
