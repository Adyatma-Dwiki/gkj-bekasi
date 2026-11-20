import type { Metadata } from 'next'
import { Ringkasan } from './Ringkasan'

export const metadata: Metadata = { title: 'Data jemaat' }

export default function HalamanRingkasan() {
  return <Ringkasan />
}
