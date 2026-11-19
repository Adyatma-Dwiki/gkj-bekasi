import type { Metadata } from 'next'
import { EditorRenungan } from './Editor'

export const metadata: Metadata = { title: 'Renungan' }

export default function Halaman() {
  return <EditorRenungan />
}
