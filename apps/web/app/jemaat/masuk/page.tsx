import type { Metadata } from 'next'
import { MasukJemaat } from './Masuk'

export const metadata: Metadata = {
  title: 'Masuk jemaat',
  robots: { index: false, follow: false },
}

export default function HalamanMasukJemaat() {
  return <MasukJemaat />
}
