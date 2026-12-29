import { describe, expect, it } from 'vitest'
import { internationalPhone } from '../src/core/phone'
import { PHONE_COUNTRIES } from '../src/shared/phone-countries'

describe('DDI selecionado para chave Pix de telefone', () => {
  it.each([
    ['BR', '(11) 99999-9999', '+5511999999999'],
    ['PT', '912 345 678', '+351912345678'],
    ['US', '(202) 555-0100', '+12025550100'],
    ['CA', '(416) 555-0100', '+14165550100'],
    ['IT', '06 1234 5678', '+390612345678'],
    ['BR', '+55 (11) 99999-9999', '+5511999999999']
  ])('combina %s e o número nacional sem duplicar DDI', (country, input, expected) => {
    expect(internationalPhone(country, input)).toBe(expected)
  })

  it.each(['', '123', 'telefone', '+351912345678', '1199999999999999'])('rejeita número inválido ou DDI incompatível: %s', (value) => {
    expect(() => internationalPhone('BR', value)).toThrow()
  })

  it('exige país existente na lista local', () => {
    expect(() => internationalPhone('ZZ', '11999999999')).toThrow(/Selecione um país/)
  })

  it('inclui países/territórios e DDIs compartilhados sem códigos globais de serviço', () => {
    expect(PHONE_COUNTRIES.length).toBeGreaterThan(240)
    expect(new Set(PHONE_COUNTRIES.map(({ region }) => region)).size).toBe(PHONE_COUNTRIES.length)
    for (const country of PHONE_COUNTRIES) {
      expect(country.region).toMatch(/^[A-Z]{2}$/)
      expect(country.dialCode).toMatch(/^[1-9]\d{0,2}$/)
      expect(country.name.length).toBeGreaterThan(1)
    }
    expect(PHONE_COUNTRIES.find(({ region }) => region === 'BR')?.dialCode).toBe('55')
    expect(PHONE_COUNTRIES.find(({ region }) => region === 'PT')?.dialCode).toBe('351')
    expect(PHONE_COUNTRIES.filter(({ dialCode }) => dialCode === '1').map(({ region }) => region)).toEqual(expect.arrayContaining(['US', 'CA', 'BS']))
  })
})
