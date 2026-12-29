import { describe, expect, it } from 'vitest'
import { buildPixPayload } from '../src/core/pix'
import type { PixInput, PixKeyType } from '../src/core/pix'

// Public fictitious vector, BCB Manual de Padrões para Iniciação do Pix §2.6.3.
const example: PixInput = { keyType: 'random', key: '123e4567-e12b-12d1-a456-426655440000', name: 'Fulano de Tal', city: 'BRASILIA' }
const official = '00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D'

function fields(payload: string): Record<string, string> {
  const parsed: Record<string, string> = {}
  for (let offset = 0; offset < payload.length;) {
    const id = payload.slice(offset, offset + 2)
    const length = Number(payload.slice(offset + 2, offset + 4))
    parsed[id] = payload.slice(offset + 4, offset + 4 + length)
    offset += 4 + length
  }
  return parsed
}

describe('QR Pix estático', () => {
  it('reproduz o payload oficial completo, incluindo CRC 1D3D', () => {
    expect(buildPixPayload(example)).toBe(official)
  })

  it('omite o valor quando o pagador deve informar e define txid sem identificação', () => {
    const result = fields(buildPixPayload({ ...example, amount: '  ' }))
    expect(result['54']).toBeUndefined()
    expect(result['53']).toBe('986')
    expect(result['58']).toBe('BR')
    expect(fields(result['62'])['05']).toBe('***')
  })

  it('normaliza vírgula decimal e acentos sem deslocar os campos TLV', () => {
    const result = fields(buildPixPayload({ ...example, name: 'João da Silva', city: 'São Paulo', amount: '25,50' }))
    expect(result['54']).toBe('25.50')
    expect(result['59']).toBe('Joao da Silva')
    expect(result['60']).toBe('Sao Paulo')
    expect(result['63']).toMatch(/^[A-F0-9]{4}$/)
  })

  it('preserva pontuação de nomes e razão social', () => {
    const result = fields(buildPixPayload({ ...example, name: "D'Ávila & Filhos" }))
    expect(result['59']).toBe("D'Avila & Filhos")
  })

  it.each([
    ['cpf', '123.456.789-09', '12345678909'],
    ['cnpj', '12.345.678/0001-95', '12345678000195'],
    ['cnpj', '12.ABC.345/01DE-35', '12ABC34501DE35'],
    ['email', ' RECEBEDOR@EXAMPLE.COM ', 'recebedor@example.com'],
    ['phone', '+55 (11) 99999-9999', '+5511999999999'],
    ['random', example.key.toUpperCase(), example.key]
  ] as const)('codifica chave %s no campo Pix, em vez de texto avulso', (keyType, key, expected) => {
    const result = fields(buildPixPayload({ ...example, keyType, key }))
    expect(fields(result['26'])).toEqual({ '00': 'br.gov.bcb.pix', '01': expected })
  })

  it.each(['0', '-1', '1,234', 'NaN', '1e3', '25.000,00', '10000000000', '0,00'])('rejeita valor inválido: %s', (amount) => {
    expect(() => buildPixPayload({ ...example, amount })).toThrow(/valor positivo/)
  })

  it.each([
    ['cpf', '123'], ['cnpj', '123'], ['email', 'sem-email'], ['email', 'pix@example..com'], ['phone', '11999999999'], ['random', 'chave incorreta']
  ] as Array<[PixKeyType, string]>)('rejeita chave %s com formato incorreto', (keyType, key) => {
    expect(() => buildPixPayload({ ...example, keyType, key })).toThrow()
  })

  it.each([{ name: 'A'.repeat(26) }, { city: 'A'.repeat(16) }, { name: '🧩' }])('rejeita campos do recebedor inválidos: %j', (patch) => {
    expect(() => buildPixPayload({ ...example, ...patch })).toThrow()
  })

  it.each([{}, { name: '', city: '' }, { name: ' ', city: ' ' }])('permite só a chave e preserva os campos EMV obrigatórios: %j', (patch) => {
    const result = fields(buildPixPayload({ keyType: 'random', key: example.key, ...patch }))
    expect(result['59']).toBe('PIX')
    expect(result['60']).toBe('NAO INFORMADO')
    expect(fields(result['26'])['01']).toBe(example.key)
    expect(result['63']).toHaveLength(4)
  })
})
