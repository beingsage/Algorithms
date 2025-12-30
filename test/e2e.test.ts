import { describe, it, expect } from 'vitest'
import { sha256Hex } from '../lib/crypto'
import { runPipelineSteps } from '../lib/pipeline'

describe('E2E flow: Input -> Biometric -> Pipeline -> QR -> Mentor Checklist', () => {
  it('runs full flow and checklist is satisfied', async () => {
    // Input step (simulate InputValidator)
    const rawValue = '123456789012'
    const hash = await sha256Hex(rawValue)
    const data = {
      inputType: 'aadhaar',
      value: rawValue.substring(0, 4) + '****' + rawValue.substring(rawValue.length - 2),
      hash,
      timestamp: new Date().toISOString(),
      biometricHash: 'b4d9c3',
    }

    // Pipeline
    const outputs = await runPipelineSteps(data, true)
    expect(outputs.input.value).toBe(hash)
    expect(outputs.civ.value).toHaveLength(64)

    // QR generation (as in QRGenerator)
    const qrData = JSON.stringify({ type: 'GSP_PASSPORT', timestamp: new Date().toISOString(), inputType: data.inputType, hash: data.hash, version: '1.0', encrypted: true })
    expect(qrData).toContain('GSP_PASSPORT')

    // Simulate audit log entries linked to pipeline run
    const pipelineId = 'run-test-1'
    const auditLog = Object.keys(outputs).map((k) => ({ action: 'ENCRYPTION_STAGE', stageId: k, details: `Completed: ${k}`, pipelineId, timestamp: new Date().toISOString() }))

    // Mentor checklist logic
    const checklist = [
      { name: 'Input hash present', ok: !!outputs.input?.value },
      { name: 'CIV derived', ok: !!outputs.civ?.value },
      { name: 'HMAC computed', ok: !!outputs.hmac?.value },
      { name: 'Checksum computed', ok: !!outputs.checksum?.value },
      { name: 'Final output', ok: !!outputs.output?.value },
      { name: 'Biometric linked', ok: !!data?.biometricHash },
      { name: 'Audit entries', ok: auditLog.length > 0 },
    ]

    checklist.forEach((it) => expect(it.ok).toBeTruthy())

    // Ensure each stage has a matching audit log
    Object.keys(outputs).forEach((stageId) => {
      const found = auditLog.find((l) => l.stageId === stageId)
      expect(found).toBeDefined()
      expect(found.pipelineId).toBe(pipelineId)
    })
  })
})
