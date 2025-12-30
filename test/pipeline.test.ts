import { describe, it, expect } from 'vitest'
import { runPipelineSteps } from '../lib/pipeline'

describe('pipeline helper', () => {
  it('returns simulated outputs when useRealCrypto=false', async () => {
    const res = await runPipelineSteps({ input: 'x' }, false)
    expect(res.input).toBeDefined()
    expect(res.civ).toBeDefined()
  })

  it('returns real-length outputs when useRealCrypto=true', async () => {
    const sample = { inputType: 'aadhaar', value: '123456789012', timestamp: new Date().toISOString(), biometricHash: 'a1b2c3' }
    const res = await runPipelineSteps(sample, true)
    expect(res.input.value).toHaveLength(64)
    expect(res.civ.value).toHaveLength(64)
    expect(res.hmac.value).toHaveLength(64)
    expect(res.checksum.value).toHaveLength(8)
    expect(res.output.value).toHaveLength(64)
    // ensure metadata keys exist
    expect(res.input.timestamp).toBeTruthy()
    expect(res.civ.provenance).toBeTruthy()
  })
})
