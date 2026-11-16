import type { Metadata } from 'next'
import { Great_Vibes, Literata, Source_Sans_3 } from 'next/font/google'
import { Kerangka } from '@/components/Kerangka'
import './globals.css'

const sans = Source_Sans_3({ subsets: ['latin'], variable: '--font-teks' })
const ayat = Literata({ subsets: ['latin'], variable: '--font-ayat' })
const skrip = Great_Vibes({ weight: '400', subsets: ['latin'], variable: '--font-skrip' })

export const metadata: Metadata = {
  title: { default: 'GKJ Bekasi', template: '%s · GKJ Bekasi' },
  description: 'Profil Gereja Kristen Jawa Bekasi, renungan harian, dan jadwal ibadah.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className={`${sans.variable} ${ayat.variable} ${skrip.variable}`}>
        <Kerangka>{children}</Kerangka>
      </body>
    </html>
  )
}
