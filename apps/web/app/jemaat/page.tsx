import type { Metadata } from 'next'
import { Formulir } from './Formulir'

export const metadata: Metadata = { title: 'Data jemaat', robots: { index: false, follow: false } }

export default function DataJemaat() {
  return <Formulir />
}
