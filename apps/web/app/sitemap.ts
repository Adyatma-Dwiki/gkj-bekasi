import type { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  const dasar = 'https://gkjbekasi.org'
  return ['', '/profil', '/pelayanan', '/jadwal', '/renungan', '/warta', '/kontak'].map((jalur) => ({
    url: `${dasar}${jalur}`,
  }))
}
