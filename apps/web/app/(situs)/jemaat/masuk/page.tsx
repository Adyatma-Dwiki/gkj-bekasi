import type { Metadata } from 'next'
import { Masuk } from './Masuk'

export const metadata: Metadata = { title: 'Masuk jemaat', robots: { index: false, follow: false } }

export default function HalamanMasuk() {
  return <Masuk />
}
