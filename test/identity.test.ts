import { describe, it, expect } from 'vitest'
import { generateIdentity, base32Encode, crc16Hex } from '../lib/identity'

describe('identity pipeline', () => {
  it('generates a GSP ID with expected format', async () => {
    const res = await generateIdentity({
      aadhaarProof: 'proof123',
      dob: '1990-01-01',
      gender: 'M',
      embedding: 'embedding-bytes',
      deviceSalt: 'dev-salt',
      issuerSalt: 'iss-salt',
      nationalRootKey: 'rootkey',
      masterTimeSalt: 'master',
      epochYear: 2025,
      role: 'DLV',
      region: 'DEL',
    })

    expect(res.gspId).toMatch(/^DLV-DEL-[A-Z0-9]+-[0-9A-F]{4}$/)
    expect(res.entropy).toBeTruthy()
    expect(res.crc).toHaveLength(4)
    expect(res.civ).toBeTruthy()
  })

  it('base32Encode and crc16Hex helpers behave consistently', () => {
    const b = new Uint8Array([0x01, 0x02, 0x03, 0x04, 0x05])
    const enc = base32Encode(b)
    expect(enc).toBeTruthy()
    const c = crc16Hex(enc + '|DLV|DEL')
    expect(c).toHaveLength(4)
  })
})
