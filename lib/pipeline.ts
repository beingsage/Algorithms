import { sha256Hex, hmacSha3Hex, crc32Hex, generateCIVHex } from "./crypto"

export const STAGES = [
  { id: "input", name: "Input Processing" },
  { id: "civ", name: "CIV Generation" },
  { id: "hmac", name: "HMAC-SHA3" },
  { id: "checksum", name: "CRC Checksum" },
  { id: "output", name: "GSP ID Output" },
]

import { generateIdentity } from './identity'

export async function runPipelineSteps(data, useRealCrypto = false, useIdentityFlow = false) {
  const outputs = {}

  if (!data) return outputs

  const mk = (value, source = "simulated", detail = null) => ({
    value,
    timestamp: new Date().toISOString(),
    provenance: { source, detail },
  })

  if (!useRealCrypto) {
    for (let i = 0; i < STAGES.length; i++) {
      outputs[STAGES[i].id] = mk(`SIM-${STAGES[i].id}-${Math.random().toString(36).substring(2, 10).toUpperCase()}`, "simulated")
    }
    return outputs
  }

  // real crypto path
  if (useIdentityFlow) {
    // run identity pipeline and return enriched outputs
    const id = await generateIdentity({
      aadhaarProof: data.aadhaarProof || null,
      dob: data.dob || null,
      gender: data.gender || null,
      embedding: data.embedding || null,
      deviceSalt: data.deviceSalt || null,
      issuerSalt: data.issuerSalt || null,
      nationalRootKey: data.nationalRootKey || null,
      masterTimeSalt: data.masterTimeSalt || null,
      epochYear: data.epochYear || null,
      role: data.role || 'GSP',
      region: data.region || 'GEN',
    })

    outputs.input = mk(data.hash || (await sha256Hex(JSON.stringify(data))), 'derived', 'sha256 of input data')
    outputs.civ = mk(id.civ, 'derived', 'sha3-512 civ')
    outputs.hmac = mk(id.h1, 'derived', 'hmac-sha3 with national root')
    outputs.checksum = mk(id.crc, 'derived', 'crc16 of entropy|role|region')
    outputs.output = mk(id.gspId, 'derived', 'GSP-ID final')

    return outputs
  }

  // Input
  const inputVal = data.hash || (await sha256Hex(JSON.stringify(data)))
  outputs.input = mk(inputVal, "derived", "sha256 of input data")

  // CIV
  const civVal = await generateCIVHex({ inputHash: inputVal, biometricHash: data.biometricHash, timestamp: data.timestamp })
  outputs.civ = mk(civVal, "derived", "generateCIVHex(inputHash|biometricHash|timestamp)")

  // HMAC-SHA3
  const hmacVal = hmacSha3Hex(inputVal || data.hash || "gsp_demo_key", civVal)
  outputs.hmac = mk(hmacVal, "derived", "hmac-sha3(key=inputHash, msg=civ)")

  // CRC of civ + hmac
  const checksumVal = crc32Hex((civVal || "") + (hmacVal || ""))
  outputs.checksum = mk(checksumVal, "derived", "crc32 of civ+hmac")

  // Final output
  const outVal = await sha256Hex((civVal || "") + (hmacVal || "") + (checksumVal || ""))
  outputs.output = mk(outVal, "derived", "sha256(civ+hmac+checksum)")

  return outputs
}

export default {
  runPipelineSteps,
  STAGES,
}
