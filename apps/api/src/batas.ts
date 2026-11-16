const jendela = new Map<string, { jumlah: number; sampai: number }>()
const BATAS = 8
const MENIT_15 = 15 * 60 * 1000

export function terlaluSering(kunci: string): boolean {
  const sekarang = Date.now()
  const ada = jendela.get(kunci)
  if (!ada || ada.sampai < sekarang) return false
  return ada.jumlah >= BATAS
}

export function catatGagal(kunci: string): void {
  const sekarang = Date.now()
  const ada = jendela.get(kunci)
  if (!ada || ada.sampai < sekarang) {
    jendela.set(kunci, { jumlah: 1, sampai: sekarang + MENIT_15 })
    return
  }
  ada.jumlah += 1
}

export function bersihkanGagal(kunci: string): void {
  jendela.delete(kunci)
}
