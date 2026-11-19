declare module 'multer' {
  type Berkas = { fieldname: string; mimetype: string; size: number; buffer: Buffer<ArrayBuffer> }
  type Tengah = (req: unknown, res: unknown, lanjut: (galat?: unknown) => void) => void
  type Pilihan = {
    storage?: unknown
    limits?: { fileSize?: number; files?: number; fields?: number; fieldSize?: number; parts?: number }
  }
  type Multer = { single(nama: string): Tengah }
  type Pabrik = ((pilihan?: Pilihan) => Multer) & {
    memoryStorage(): unknown
    MulterError: new (...args: never[]) => Error & { code: string; field?: string }
  }
  const multer: Pabrik
  export default multer
  export type { Berkas }
}
