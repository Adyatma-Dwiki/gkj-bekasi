import type { Metadata } from 'next'
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from 'next/font/google'
import { Kerangka } from '@/components/Kerangka'
import './globals.css'

const sans = Plus_Jakarta_Sans({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-teks' })
const judul = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-judul' })

export const metadata: Metadata = {
  title: { default: 'GKJ Bekasi', template: '%s | GKJ Bekasi' },
  description: 'Profil Gereja Kristen Jawa Bekasi, renungan harian, dan jadwal ibadah.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className={`${sans.variable} ${judul.variable}`}>
        <Kerangka>{children}</Kerangka>
      </body>
    </html>
  )
}
