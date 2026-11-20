import type { Metadata } from 'next'
import { Keluarga } from './Keluarga'

export const metadata: Metadata = { title: 'Keluarga' }

export default function HalamanKeluarga() {
  return <Keluarga />
}
