import { NextRequest, NextResponse } from 'next/server'

const API = process.env.API_URL ?? 'http://127.0.0.1:4000'

async function terus(req: NextRequest, jalur: string[]) {
  const gabung = jalur.join('/')
  if (gabung === 'jemaat/keluar' || gabung === 'auth/keluar') {
    const nama = gabung.startsWith('jemaat') ? 'gkj_jemaat' : 'gkj_staf'
    const jawaban = NextResponse.json({ pesan: 'Anda sudah keluar.' })
    jawaban.cookies.delete(nama)
    return jawaban
  }

  const header = new Headers()
  const jenis = req.headers.get('content-type')
  if (jenis) header.set('content-type', jenis)
  const kue = req.headers.get('cookie')
  if (kue) header.set('cookie', kue)
  const adaBadan = req.method !== 'GET' && req.method !== 'HEAD'
  const res = await fetch(`${API}/v1/${gabung}${req.nextUrl.search}`, {
    method: req.method,
    headers: header,
    body: adaBadan ? await req.text() : undefined,
    cache: 'no-store',
  })
  const teks = await res.text()
  let data: Record<string, unknown> = {}
  try {
    data = teks ? (JSON.parse(teks) as Record<string, unknown>) : {}
  } catch {
    data = { pesan: teks }
  }
  const token = typeof data.token === 'string' ? data.token : null
  if (token) delete data.token
  const jawaban = NextResponse.json(data, { status: res.status })
  if (token) {
    const nama = gabung.startsWith('jemaat/') ? 'gkj_jemaat' : 'gkj_staf'
    jawaban.cookies.set(nama, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 12,
    })
  }
  return jawaban
}

export function GET(req: NextRequest, konteks: { params: Promise<{ jalur: string[] }> }) {
  return konteks.params.then((params) => terus(req, params.jalur))
}
export function POST(req: NextRequest, konteks: { params: Promise<{ jalur: string[] }> }) {
  return konteks.params.then((params) => terus(req, params.jalur))
}
export function PUT(req: NextRequest, konteks: { params: Promise<{ jalur: string[] }> }) {
  return konteks.params.then((params) => terus(req, params.jalur))
}
export function PATCH(req: NextRequest, konteks: { params: Promise<{ jalur: string[] }> }) {
  return konteks.params.then((params) => terus(req, params.jalur))
}
export function DELETE(req: NextRequest, konteks: { params: Promise<{ jalur: string[] }> }) {
  return konteks.params.then((params) => terus(req, params.jalur))
}
