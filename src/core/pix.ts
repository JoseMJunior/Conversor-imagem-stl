export type PixKeyType = 'cpf' | 'cnpj' | 'email' | 'phone' | 'random'

export interface PixInput {
  keyType: PixKeyType
  key: string
  name?: string
  city?: string
  amount?: string
}

// BR Code: CRC-16/CCITT-FALSE, polynomial 0x1021, initial value 0xFFFF.
// This checksum detects data errors; it is not a cryptographic signature.
function checksum(text: string): string {
  let crc = 0xffff
  for (const byte of new TextEncoder().encode(text)) {
    crc ^= byte << 8
    for (let bit = 0; bit < 8; bit++) crc = ((crc << 1) ^ (crc & 0x8000 ? 0x1021 : 0)) & 0xffff
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

function field(id: string, value: string): string {
  const length = new TextEncoder().encode(value).length
  if (length < 1 || length > 99) throw new Error('Um campo do Pix excedeu o tamanho permitido.')
  return id + length.toString().padStart(2, '0') + value
}

function receiver(value: string, label: string, max: number): string {
  const normalized = value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().replace(/\s+/g, ' ')
  if (!normalized || normalized.length > max || !/^[\x20-\x7e]+$/.test(normalized)) {
    throw new Error(`${label}: use de 1 a ${max} caracteres, com letras, números e pontuação simples.`)
  }
  return normalized
}

function normalizeKey(type: PixKeyType, value: string): string {
  let key = value.trim()
  switch (type) {
    case 'cpf':
      key = key.replace(/[.\-]/g, '')
      if (!/^\d{11}$/.test(key)) throw new Error('Informe um CPF com 11 dígitos.')
      break
    case 'cnpj':
      key = key.replace(/[./\-]/g, '').toUpperCase()
      if (!/^[A-Z0-9]{12}\d{2}$/.test(key)) throw new Error('Informe um CNPJ com 14 caracteres.')
      break
    case 'phone':
      key = key.replace(/[ ()\-]/g, '')
      if (!/^\+[1-9]\d{1,14}$/.test(key)) throw new Error('Informe o telefone com + e código do país. Exemplo: +5511999999999.')
      break
    case 'email':
      key = key.toLowerCase()
      if (!/^[a-z0-9.!#$&'*+/=?^_`{|}~\-]+@[a-z0-9](?:[a-z0-9\-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9\-]{0,61}[a-z0-9])?)*$/.test(key) || key.length > 77) throw new Error('Informe um e-mail válido com até 77 caracteres.')
      break
    case 'random':
      key = key.toLowerCase()
      if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(key)) throw new Error('Informe a chave aleatória completa, como aparece no banco.')
      break
    default: throw new Error('Selecione o tipo da chave Pix.')
  }
  return key
}

/** Static Pix BR Code. Key registration/ownership is checked by the payer's bank. */
export function buildPixPayload(input: PixInput): string {
  const key = normalizeKey(input.keyType, input.key)
  // Keep mandatory EMV fields even when the form collects only a Pix key.
  // The payer's bank obtains the beneficiary name from DICT, not field 59.
  const name = receiver(input.name?.trim() || 'PIX', 'Nome do recebedor', 25)
  const city = receiver(input.city?.trim() || 'NAO INFORMADO', 'Cidade', 15)
  let amountField = ''
  const amount = input.amount?.trim()
  if (amount) {
    if (!/^\d{1,10}(?:[.,]\d{1,2})?$/.test(amount) || Number(amount.replace(',', '.')) <= 0) throw new Error('Informe um valor positivo com até duas casas decimais, ou deixe em branco.')
    amountField = field('54', Number(amount.replace(',', '.')).toFixed(2))
  }
  const payload = field('00', '01') + field('26', field('00', 'br.gov.bcb.pix') + field('01', key))
    + field('52', '0000') + field('53', '986') + amountField + field('58', 'BR')
    + field('59', name) + field('60', city) + field('62', field('05', '***')) + '6304'
  return payload + checksum(payload)
}
