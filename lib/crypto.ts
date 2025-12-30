// Lightweight crypto helpers (browser-friendly)
import { sha3_256 } from "js-sha3"

export async function sha256Hex(input: string | Uint8Array): Promise<string> {
  let data: Uint8Array
  if (typeof input === "string") {
    data = new TextEncoder().encode(input)
  } else {
    data = input
  }

  const hashBuffer = await crypto.subtle.digest("SHA-256", data)
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}

// HMAC-SHA3-256 implementation using js-sha3
export function hmacSha3Hex(key: string | Uint8Array, message: string | Uint8Array): string {
  // HMAC: H((K ^ opad) || H((K ^ ipad) || m))
  const blockSize = 136 // block size in bytes for SHA3-256 (rate r=1088 bits => 136 bytes)

  const keyBytes = typeof key === "string" ? new TextEncoder().encode(key) : key
  const msgBytes = typeof message === "string" ? new TextEncoder().encode(message) : message

  const keyPadded = new Uint8Array(blockSize)
  keyPadded.set(keyBytes.slice(0, blockSize))

  const ipad = 0x36
  const opad = 0x5c

  const inner = new Uint8Array(blockSize + msgBytes.length)
  for (let i = 0; i < blockSize; i++) inner[i] = keyPadded[i] ^ ipad
  inner.set(msgBytes, blockSize)

  const innerHash = sha3_256.arrayBuffer(inner)

  const innerHashBytes = new Uint8Array(innerHash)

  const outer = new Uint8Array(blockSize + innerHashBytes.length)
  for (let i = 0; i < blockSize; i++) outer[i] = keyPadded[i] ^ opad
  outer.set(innerHashBytes, blockSize)

  const outerHash = sha3_256.arrayBuffer(outer)
  return Array.from(new Uint8Array(outerHash)).map((b) => b.toString(16).padStart(2, "0")).join("")
}

// CRC32 implementation (small, dependency-free)
export function crc32Hex(input: string | Uint8Array): string {
  const table = (function () {
    const t = new Uint32Array(256)
    for (let i = 0; i < 256; i++) {
      let c = i
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
      t[i] = c >>> 0
    }
    return t
  })()

  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input
  let crc = 0xffffffff
  for (let i = 0; i < bytes.length; i++) {
    crc = (crc >>> 8) ^ table[(crc ^ bytes[i]) & 0xff]
  }
  crc = crc ^ 0xffffffff
  // ensure unsigned hex representation
  return (crc >>> 0).toString(16).padStart(8, "0")
}

// Generate a Core Identity Vector (CIV) deterministically
export async function generateCIVHex({ inputHash, biometricHash, timestamp }: { inputHash?: string; biometricHash?: string; timestamp?: string; }): Promise<string> {
  const parts = [inputHash || "", biometricHash || "", timestamp || ""].join("|")
  return sha256Hex(parts)
}

export default {
  sha256Hex,
  hmacSha3Hex,
  crc32Hex,
  generateCIVHex,
}
