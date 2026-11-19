import type { Metadata } from 'next'
import { MasukAdmin } from './Masuk'

export const metadata: Metadata = { title: 'Masuk pengurus', robots: { index: false, follow: false } }

export default function Halaman() {
  return <MasukAdmin />
}
