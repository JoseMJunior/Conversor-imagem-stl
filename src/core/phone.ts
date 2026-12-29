import { PHONE_COUNTRIES } from '../shared/phone-countries'

/** Combine the selected DDI with a national number, preserving significant zeros. */
export function internationalPhone(region: string, value: string): string {
  const country = PHONE_COUNTRIES.find((entry) => entry.region === region)
  if (!country) throw new Error('Selecione um país para o telefone.')
  const compact = value.trim().replace(/[ ().\-]/g, '')
  const prefix = `+${country.dialCode}`
  if (compact.startsWith('+') && !compact.startsWith(prefix)) throw new Error('O DDI do telefone é diferente do país selecionado. Confira o país e o número.')
  const national = compact.startsWith('+') ? compact.slice(prefix.length) : compact
  if (!/^\d{4,14}$/.test(national) || country.dialCode.length + national.length > 15) throw new Error('Informe o telefone com DDD, usando apenas números e até 15 dígitos ao incluir o DDI.')
  return prefix + national
}

export function countryFlag(region: string): string {
  return String.fromCodePoint(...Array.from(region, (char) => 0x1f1e6 + char.charCodeAt(0) - 65))
}
