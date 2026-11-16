import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Halaman tidak ditemukan' }

export default function TidakAda() {
  return (
    <article>
      <h1 className="ayat text-4xl text-hijau-dalam">Halaman tidak ditemukan</h1>
      <p className="mt-3">Alamat itu tidak ada di situs GKJ Bekasi.</p>
      <Link href="/" className="mt-4 inline-block">Kembali ke beranda</Link>
    </article>
  )
}
