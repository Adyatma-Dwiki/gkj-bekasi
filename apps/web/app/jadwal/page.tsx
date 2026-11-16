import type { Metadata } from 'next'
import Link from 'next/link'
import { Sampul } from '@/components/Sampul'
import { ambil, namaHari, tanggalPanjang } from '@/lib/api'
import { foto } from '@/lib/foto'

export const metadata: Metadata = { title: 'Jadwal' }

type Item = {
  nama: string
  jamMulai: string
  jamSelesai: string | null
  tempat: string
  bahasaIbadah: string | null
  catatan: string | null
}
type Hari = { tanggal: string; berlangsung: Item[]; dibatalkan: Array<Item & { alasan: string }> }
type Rutin = Item & { hari: number }
type Jawaban = { rutin: Rutin[]; hari: Hari[] }

function geser(hari: number) {
  const tanggal = new Date()
  tanggal.setDate(tanggal.getDate() + hari)
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(tanggal)
}

function jam(item: { jamMulai: string; jamSelesai: string | null }) {
  return item.jamSelesai ? `${item.jamMulai}–${item.jamSelesai}` : item.jamMulai
}

export default async function Jadwal() {
  const dari = geser(0)
  const sampai = geser(13)
  const data = await ambil<Jawaban>(`/v1/jadwal?dari=${dari}&sampai=${sampai}`)
  const rutin = data?.rutin ?? []
  const hari = data?.hari ?? []

  return (
    <div className="lebar-penuh">
      <Sampul judul="Jadwal" gambar={foto.ibadah} />
      <article className="mx-auto grid max-w-5xl gap-12 px-5 py-14">
        <Lembar judul="Kegiatan rutin">
          <table className="w-full min-w-[40rem] border-collapse text-sm">
            <thead>
              <tr className="bg-neutral-100 text-left text-xs tracking-wide text-neutral-600">
                <th className="border border-neutral-300 px-3 py-2 font-semibold">Hari</th>
                <th className="border border-neutral-300 px-3 py-2 font-semibold">Jam</th>
                <th className="border border-neutral-300 px-3 py-2 font-semibold">Kegiatan</th>
                <th className="border border-neutral-300 px-3 py-2 font-semibold">Tempat</th>
                <th className="border border-neutral-300 px-3 py-2 font-semibold">Bahasa</th>
              </tr>
            </thead>
            <tbody>
              {rutin.length === 0 ? (
                <tr>
                  <td className="border border-neutral-300 px-3 py-3 text-lembut" colSpan={5}>Belum ada jadwal rutin.</td>
                </tr>
              ) : null}
              {rutin.map((item) => (
                <tr key={`${item.hari}-${item.jamMulai}-${item.nama}`} className="even:bg-neutral-50">
                  <td className="border border-neutral-300 px-3 py-2">{namaHari[item.hari]}</td>
                  <td className="border border-neutral-300 px-3 py-2 whitespace-nowrap">{jam(item)}</td>
                  <td className="border border-neutral-300 px-3 py-2">
                    {item.nama}
                    {item.catatan ? <span className="mt-0.5 block text-xs text-lembut">{item.catatan}</span> : null}
                  </td>
                  <td className="border border-neutral-300 px-3 py-2">{item.tempat}</td>
                  <td className="border border-neutral-300 px-3 py-2">{item.bahasaIbadah ?? ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Lembar>

        <Lembar judul="Dua minggu ke depan">
          <table className="w-full min-w-[40rem] border-collapse text-sm">
            <thead>
              <tr className="bg-neutral-100 text-left text-xs tracking-wide text-neutral-600">
                <th className="border border-neutral-300 px-3 py-2 font-semibold">Tanggal</th>
                <th className="border border-neutral-300 px-3 py-2 font-semibold">Jam</th>
                <th className="border border-neutral-300 px-3 py-2 font-semibold">Kegiatan</th>
                <th className="border border-neutral-300 px-3 py-2 font-semibold">Tempat</th>
                <th className="border border-neutral-300 px-3 py-2 font-semibold">Keterangan</th>
              </tr>
            </thead>
            <tbody>
              {hari.length === 0 ? (
                <tr>
                  <td className="border border-neutral-300 px-3 py-3 text-lembut" colSpan={5}>Belum ada jadwal.</td>
                </tr>
              ) : null}
              {hari.map((satu) => {
                const baris = [
                  ...satu.berlangsung.map((item) => ({ ...item, batal: false as const, alasan: '' })),
                  ...satu.dibatalkan.map((item) => ({ ...item, batal: true as const })),
                ]
                if (baris.length === 0) {
                  return (
                    <tr key={satu.tanggal} className="even:bg-neutral-50">
                      <td className="border border-neutral-300 px-3 py-2">{tanggalPanjang(satu.tanggal)}</td>
                      <td className="border border-neutral-300 px-3 py-2 text-lembut" colSpan={4}>Tidak ada tambahan pada hari ini.</td>
                    </tr>
                  )
                }
                return baris.map((item, indeks) => (
                  <tr key={`${satu.tanggal}-${item.jamMulai}-${item.nama}-${item.batal}`} className="even:bg-neutral-50">
                    <td className="border border-neutral-300 px-3 py-2">{indeks === 0 ? tanggalPanjang(satu.tanggal) : ''}</td>
                    <td className={`border border-neutral-300 px-3 py-2 whitespace-nowrap ${item.batal ? 'text-lembut line-through' : ''}`}>{jam(item)}</td>
                    <td className={`border border-neutral-300 px-3 py-2 ${item.batal ? 'text-lembut line-through' : ''}`}>{item.nama}</td>
                    <td className={`border border-neutral-300 px-3 py-2 ${item.batal ? 'text-lembut line-through' : ''}`}>{item.tempat}</td>
                    <td className="border border-neutral-300 px-3 py-2">{item.batal ? item.alasan : ''}</td>
                  </tr>
                ))
              })}
            </tbody>
          </table>
        </Lembar>

        <Link href="/" className="text-sm font-semibold no-underline">Kembali ke beranda</Link>
      </article>
    </div>
  )
}

function Lembar({ judul, children }: { judul: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="inline-block border border-b-0 border-neutral-300 bg-black px-4 py-2 text-xs font-semibold tracking-[0.16em] text-white">
        {judul.toUpperCase()}
      </h2>
      <div className="overflow-x-auto border border-neutral-300 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
        {children}
      </div>
    </section>
  )
}
