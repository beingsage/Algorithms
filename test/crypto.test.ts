import { describe, it, expect } from 'vitest'
import { sha256Hex, crc32Hex, generateCIVHex, hmacSha3Hex } from '../lib/crypto'

describe('crypto helpers', () => {
  it('sha256Hex returns correct length and known vector', async () => {
    const res = await sha256Hex('hello')
    expect(res).toHaveLength(64)
    // known SHA-256 for 'hello'
    expect(res).toBe('2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824')
  })

  it('crc32Hex returns expected value for known input', () => {
    const res = crc32Hex('hello')
    expect(res).toBe('3610a686')
  })

  it('generateCIVHex combines parts deterministically', async () => {
    const a = await generateCIVHex({ inputHash: 'a', biometricHash: 'b', timestamp: 't' })
    const b = await generateCIVHex({ inputHash: 'a', biometricHash: 'b', timestamp: 't' })
    expect(a).toBe(b)
    expect(a).toHaveLength(64)
  })

  it('hmacSha3Hex returns hex of expected length', () => {
    const res = hmacSha3Hex('key', 'message')
    expect(res).toHaveLength(64)
  })
})
