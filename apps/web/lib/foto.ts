export type Foto = { src: string; alt: string }

export const foto = {
  beranda: { src: '/gambar/beranda-ibadah-minggu.jpg', alt: 'Jemaat GKJ Bekasi mengikuti ibadah Minggu, menghadap mimbar dan salib' },
  gedung: { src: '/gambar/gedung-ruang-ibadah.jpg', alt: 'Ruang ibadah GKJ Bekasi dengan balkon, mimbar, dan jemaat' },
  ibadah: { src: '/gambar/jemaat-ibadah-siang.jpg', alt: 'Jemaat memenuhi bangku dalam ibadah Minggu siang' },
  pelayanan: { src: '/gambar/paduan-suara.jpg', alt: 'Paduan suara jemaat bernyanyi dalam ibadah' },
  renungan: { src: '/gambar/jemaat-berdoa.jpg', alt: 'Jemaat menundukkan kepala dan berdoa' },
} satisfies Record<string, Foto>

export const setFoto = {
  beranda: [foto.beranda, foto.gedung, foto.ibadah, foto.pelayanan],
  profil: [foto.gedung, foto.beranda, foto.renungan, foto.ibadah],
  pelayanan: [foto.pelayanan, foto.renungan, foto.ibadah, foto.gedung],
  ibadah: [foto.ibadah, foto.beranda, foto.gedung, foto.pelayanan],
} as const satisfies Record<string, readonly [Foto, Foto, Foto, Foto]>
