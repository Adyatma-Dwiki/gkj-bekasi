import type { Metadata } from 'next'
import { DaftarPengguna } from '../orang/Editor'

export const metadata: Metadata = { title: 'Pengguna' }

export default function Halaman() {
  return <DaftarPengguna />
}
