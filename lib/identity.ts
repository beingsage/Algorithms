import { sha3_512, sha3_256 } from "js-sha3"
import { hmacSha3Hex, sha256Hex } from "./crypto"

// Simple CRC16 (CCITT-FALSE) implementation
export function crc16Hex(input: string | Uint8Array): string {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input
  let crc = 0xffff
  for (let i = 0; i < bytes.length; i++) {
    crc ^= (bytes[i] << 8)
    for (let j = 0; j < 8; j++) {
      crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0")
}

// Base32 Crockford encoding for short human-safe ID
const BASE32_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"
export function base32Encode(bytes: Uint8Array): string {
  let bits = 0
  let value = 0
  let output = ""
  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i]
    bits += 8
    while (bits >= 5) {
      bits -= 5
      output += BASE32_ALPHABET[(value >>> bits) & 0x1f]
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 0x1f]
  }
  return output
}

export async function generateIdentity({ aadhaarProof, dob, gender, embedding, deviceSalt, issuerSalt, nationalRootKey, masterTimeSalt, epochYear, role, region }) {
  // Layer 1: Aadhaar proof verification (simulated check)
  const aadhaarVerified = !!aadhaarProof // assume proof validated externally

  // Layer 2: Biometric presence
  // embedding should be a base64 or string representation
  const embBytes = typeof embedding === 'string' ? new TextEncoder().encode(embedding) : embedding || new Uint8Array()
  const deviceBytes = new TextEncoder().encode(deviceSalt || '')
  const issuerBytes = new TextEncoder().encode(issuerSalt || '')
  const bioInput = new Uint8Array([...Array.from(embBytes), ...Array.from(deviceBytes), ...Array.from(issuerBytes)])
  const bioHash = sha3_512.array(bioInput)
  const bioHashHex = Array.from(new Uint8Array(bioHash)).map(b => b.toString(16).padStart(2,'0')).join('')

  // Layer 3: CIV
  const civInput = aadhaarVerified ? `${aadhaarProof}|${dob}|${gender}|${bioHashHex}|${issuerSalt}` : `|${dob}|${gender}|${bioHashHex}|${issuerSalt}`
  const civ = sha3_512(civInput)

  // Layer 4: Sovereign Root Key Derivation
  const rootKey = nationalRootKey || 'demo_national_root_key'
  const h1 = hmacSha3Hex(civ, rootKey)

  // Layer 5: Time-Evolving Salt
  const epoch = epochYear || new Date().getUTCFullYear()
  const timeSalt = sha3_256((masterTimeSalt || 'master_salt') + '|' + epoch)
  const h2 = hmacSha3Hex(h1, timeSalt)

  // Layer 6: Namespace Binding
  const h3 = sha3_256(h2 + '|' + (role || '') + '|' + (region || ''))

  // Layer 7: Human-Safe ID Encoding
  // Take first 5 bytes (40 bits) of H3
  const h3Bytes = new Uint8Array(h3.match(/.{1,2}/g).map(b => parseInt(b, 16)))
  const entropyBytes = h3Bytes.slice(0, 5)
  const entropyEncoded = base32Encode(entropyBytes)
  const crc = crc16Hex(entropyEncoded + '|' + (role || '') + '|' + (region || ''))
  const gspId = `${(role || 'UNK').toUpperCase()}-${(region || 'GEN').toUpperCase()}-${entropyEncoded}-${crc}`

  return {
    layer1: { aadhaarVerified },
    layer2: { bioHash: bioHashHex },
    civ: civ,
    h1,
    h2,
    h3,
    entropy: entropyEncoded,
    crc,
    gspId,
  }
}

export default { generateIdentity, crc16Hex, base32Encode }
