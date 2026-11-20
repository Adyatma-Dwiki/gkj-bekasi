import type { Metadata } from 'next'
import { Identitas } from './Identitas'

export const metadata: Metadata = { title: 'Identitas' }

export default function HalamanIdentitas() {
  return <Identitas />
}
