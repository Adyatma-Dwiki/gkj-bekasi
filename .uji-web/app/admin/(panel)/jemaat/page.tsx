import type { Metadata } from 'next'
import { DaftarJemaat } from '../orang/Editor'

export const metadata: Metadata = { title: 'Jemaat' }

export default function Halaman() {
  return <DaftarJemaat />
}
