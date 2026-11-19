import type { Metadata } from 'next'
import { EditorWarta } from './Editor'

export const metadata: Metadata = { title: 'Warta' }

export default function Halaman() {
  return <EditorWarta />
}
