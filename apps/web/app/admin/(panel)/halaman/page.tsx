import type { Metadata } from 'next'
import { EditorHalaman } from './Editor'

export const metadata: Metadata = { title: 'Halaman' }

export default function Halaman() {
  return <EditorHalaman />
}
