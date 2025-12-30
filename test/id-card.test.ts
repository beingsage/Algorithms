import { describe, it, expect } from 'vitest'
import IDCard, { formatGspId } from '../components/gsp/id-card'

describe('ID Card component basic', () => {
  it('exports a renderable component', () => {
    expect(typeof IDCard).toBe('function')
  })

  it('formatGspId returns placeholder when missing', () => {
    expect(formatGspId(null)).toBe('AAAA-BBBB-CCCC')
  })

  it('accepts data and pipelineOutputs props without throwing', () => {
    const data = { name: 'Test User', role: 'TEST', region: 'TEST-REGION', capturedImage: 'data:image/png;base64,abc' }
    const pipelineOutputs = { output: { value: 'DLV-REG-ABCD-1234' } }
    expect(() => IDCard({ data, pipelineOutputs })).not.toThrow()
  })
})
