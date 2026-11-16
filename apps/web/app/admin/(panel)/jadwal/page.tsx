import type { Metadata } from 'next'
import { EditorJadwal } from './Editor'

export const metadata: Metadata = { title: 'Jadwal' }

export default function Halaman() {
  return <EditorJadwal />
}
