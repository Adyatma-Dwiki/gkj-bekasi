import type { Metadata } from 'next'
import { LihatJemaat } from './LihatJemaat'

export const metadata: Metadata = { title: 'Jemaat' }

export default function Halaman() {
  return <LihatJemaat />
}
