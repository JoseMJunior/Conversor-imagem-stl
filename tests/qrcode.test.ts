import { describe, expect, it } from 'vitest'
import QRCode from 'qrcode'

describe('geração local de QR Code', () => {
  it('gera uma matriz quadrada de módulos para um dado', () => {
    const qr = QRCode.create('https://example.com/contorno', { errorCorrectionLevel: 'M' })
    expect(qr.modules.size).toBeGreaterThanOrEqual(21)
    expect(qr.modules.size % 4).toBe(1)
    expect(qr.modules.data).toHaveLength(qr.modules.size ** 2)
    expect(qr.modules.get(0, 0)).toBe(1)
  })

  it('exporta um SVG independente do conteúdo original', async () => {
    const [first, second] = await Promise.all([
      QRCode.toString('primeiro dado', { type: 'svg', margin: 4 }),
      QRCode.toString('segundo dado', { type: 'svg', margin: 4 })
    ])
    expect(first).toContain('<svg')
    expect(first).toContain('viewBox=')
    expect(second).toContain('<svg')
    expect(first).not.toBe(second)
  })
})
