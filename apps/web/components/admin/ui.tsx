import type { ReactNode } from 'react'

export const kelasBidang =
  'w-full rounded-md border border-garis bg-kartu px-3 py-2 text-sm font-normal text-tinta'

export const kelasTombol =
  'rounded-md bg-cokelat px-4 py-2 text-sm font-semibold text-kertas disabled:opacity-60'

export const kelasTautan = 'text-sm font-semibold text-cokelat underline decoration-cokelat/40 underline-offset-2'

export const kelasGalat = 'text-sm font-semibold text-[#9b2c2c]'

export const sel = 'px-3 py-3 align-top'

export function LabelBidang({
  label,
  children,
  petunjuk,
}: {
  label: string
  children: ReactNode
  petunjuk?: ReactNode
}) {
  return (
    <label className="grid gap-1.5 text-sm font-semibold text-tinta">
      <span>{label}</span>
      {children}
      {petunjuk ? <span className="font-normal leading-5 text-lembut">{petunjuk}</span> : null}
    </label>
  )
}

const teksStatus: Record<string, string> = {
  draf: 'Draf',
  terbit: 'Terbit',
  nonaktif: 'Nonaktif',
  aktif: 'Aktif',
}

export function LencanaStatus({ status }: { status: string }) {
  const hidup = status === 'terbit' || status === 'aktif'
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${hidup ? 'bg-kertas text-cokelat ring-cokelat/25' : 'bg-mori text-lembut ring-garis'}`}
    >
      {teksStatus[status] ?? status}
    </span>
  )
}

export function JudulHalaman({ judul, children }: { judul: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <h1 className="font-judul text-3xl font-bold tracking-tight text-nila-dalam">{judul}</h1>
      {children}
    </div>
  )
}

export function DaftarCMS({
  kolom,
  jumlah,
  kosong,
  children,
}: {
  kolom: string[]
  jumlah: number
  kosong: string
  children: ReactNode
}) {
  if (jumlah === 0) {
    return <p className="border border-dashed border-garis bg-kartu px-4 py-8 text-sm leading-6 text-lembut">{kosong}</p>
  }
  return (
    <div className="overflow-x-auto border border-garis bg-kartu">
      <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-garis text-lembut">
            {kolom.map((nama) => (
              <th key={nama} scope="col" className="px-3 py-2 font-semibold">
                {nama}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-garis">{children}</tbody>
      </table>
    </div>
  )
}
