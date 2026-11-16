import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { cocokSandi, hashSandiTanggal } from './sandi'

describe('hash sandi jemaat', () => {
  it('menyimpan DDMMYY dengan salt, dan dua hash tidak sama', () => {
    const pertama = hashSandiTanggal('1990-01-15')
    const kedua = hashSandiTanggal('1990-01-15')
    assert.ok(pertama && kedua)
    assert.notEqual(pertama, kedua)
    assert.equal(pertama.startsWith('scrypt$'), true)
    assert.equal(cocokSandi('150190', pertama), true)
    assert.equal(cocokSandi('15011990', pertama), false)
    assert.equal(cocokSandi('1990-01-15', pertama), false)
  })
})
