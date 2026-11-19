import type { Metadata } from 'next'
import Link from 'next/link'
import { Kerangka } from '@/components/Kerangka'

export const metadata: Metadata = { title: 'Halaman tidak ditemukan' }

export default function TidakAda() {
  return (
    <Kerangka>
      <article>
        <h1 className="text-5xl font-extrabold text-tinta">Halaman tidak ditemukan</h1>
        <Link href="/" className="mt-6 inline-block border-b-2 border-masa pb-0.5 font-semibold text-tinta no-underline">Kembali ke beranda</Link>
      </article>
    </Kerangka>
  )
}
