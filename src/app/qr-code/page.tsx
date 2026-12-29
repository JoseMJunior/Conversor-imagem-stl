'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import QRCode from 'qrcode'
import { ArrowDownToLine, ArrowLeft, Box, Check, LoaderCircle, QrCode, ShieldCheck } from 'lucide-react'
import { DEFAULT_OPTIONS } from '../../shared/types'
import type { ConversionResult, WorkerResponse } from '../../shared/types'
import { buildPixPayload } from '../../core/pix'
import type { PixInput, PixKeyType } from '../../core/pix'
import { countryFlag, internationalPhone } from '../../core/phone'
import { PHONE_COUNTRIES } from '../../shared/phone-countries'

const qrOptions = { errorCorrectionLevel: 'M' as const, margin: 4, color: { dark: '#000000', light: '#ffffff' } }
const phoneCountries = [...PHONE_COUNTRIES].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))

export default function QrCodePage() {
  const [value, setValue] = useState('')
  const [mode, setMode] = useState<'text' | 'pix'>('text')
  const [pix, setPix] = useState<PixInput>({ keyType: 'cpf', key: '', amount: '' })
  const [phoneCountry, setPhoneCountry] = useState('BR')
  const [payload, setPayload] = useState('')
  const [width, setWidth] = useState(100)
  const [thickness, setThickness] = useState(3)
  const [preview, setPreview] = useState('')
  const [svg, setSvg] = useState('')
  const [result, setResult] = useState<ConversionResult | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const worker = useRef<Worker | null>(null)
  const sequence = useRef(0)

  useEffect(() => {
    const instance = new Worker(new URL('../../components/conversion.worker.ts', import.meta.url), { type: 'module' })
    worker.current = instance
    instance.onmessage = ({ data }: MessageEvent<WorkerResponse>) => {
      if (data.id !== sequence.current) return
      setBusy(false)
      if ('error' in data) { setError(data.error); return }
      setResult(data.result); setError('')
    }
    instance.onerror = () => { setBusy(false); setError('O motor 3D não pôde iniciar. Recarregue a página e tente novamente.') }
    return () => { sequence.current++; instance.terminate(); worker.current = null }
  }, [])

  function invalidate() {
    sequence.current++
    setPreview(''); setSvg(''); setResult(null); setPayload(''); setBusy(false); setError(''); setNotice('')
  }

  function changePix<K extends keyof PixInput>(key: K, next: PixInput[K]) {
    invalidate()
    setPix((current) => ({ ...current, [key]: next }))
  }

  async function generate() {
    if (!Number.isFinite(width) || width <= 0 || width > 10000 || !Number.isFinite(thickness) || thickness <= 0 || thickness > 10000) { setError('Informe largura e espessura maiores que zero e até 10.000 mm.'); return }
    setBusy(true); setError(''); setNotice(''); setResult(null)
    const id = ++sequence.current
    try {
      const text = mode === 'pix' ? buildPixPayload({ ...pix, key: pix.keyType === 'phone' ? internationalPhone(phoneCountry, pix.key) : pix.key }) : value.trim()
      if (!text) throw new Error('Digite um texto ou link para gerar o QR Code.')
      const modules = QRCode.create(text, { errorCorrectionLevel: 'M' }).modules.size
      const dataUrl = await QRCode.toDataURL(text, { ...qrOptions, scale: 8 })
      const vector = await QRCode.toString(text, { ...qrOptions, type: 'svg' })
      if (id !== sequence.current) return
      setPreview(dataUrl); setSvg(vector); setPayload(mode === 'pix' ? text : '')
      const bitmap = await createImageBitmap(dataUrlBlob(dataUrl))
      if (id !== sequence.current) { bitmap.close(); return }
      const canvas = document.createElement('canvas')
      canvas.width = bitmap.width; canvas.height = bitmap.height
      const context = canvas.getContext('2d', { willReadFrequently: true })
      if (!context) throw new Error('Não foi possível preparar a imagem do QR Code.')
      context.drawImage(bitmap, 0, 0); bitmap.close()
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height)
      worker.current?.postMessage({ id, image: { width: canvas.width, height: canvas.height, data: pixels.data }, options: { ...DEFAULT_OPTIONS, mode: 'dark', width, thickness, simplify: 0, base: true, baseThickness: 1, baseMargin: Math.max(2, width * 4 / modules) } })
    } catch (failure) {
      if (id === sequence.current) { setBusy(false); setError(failure instanceof Error ? failure.message : 'Não foi possível gerar o QR Code.') }
    }
  }

  function download(format: 'png' | 'svg' | 'stl') {
    if (format === 'stl' && !result) return
    const blob = format === 'png' ? dataUrlBlob(preview) : format === 'svg' ? new Blob([svg], { type: 'image/svg+xml' }) : null
    if (format === 'stl') {
      void import('../../core/export').then(({ exportSTL }) => saveBlob(new Blob([new Uint8Array(exportSTL(result!))], { type: 'model/stl' }), 'qrcode.stl')).catch(() => setError('Não foi possível exportar o STL.'))
    } else if (blob) saveBlob(blob, `qrcode.${format}`)
    setNotice(`Download ${format.toUpperCase()} iniciado.`)
  }

  return <div className="qr-page">
    <header className="app-header qr-header"><div className="brand"><div className="brand-symbol"><QrCode size={23} /></div><span>contorno<span className="brand-studio">STUDIO</span></span></div><div className="header-path"><span>Área de criação</span><span>›</span><strong>Gerador de QR Code</strong></div><span className="local-badge"><span />100% local</span></header>
    <main className="qr-main">
      <Link className="qr-back" href="/"><ArrowLeft size={15} />Voltar ao conversor</Link>
      <div className="qr-heading"><div className="eyebrow"><span /> NOVA FERRAMENTA</div><h1>Seu dado, em três formatos<span>.</span></h1><p>Gere um QR Code e baixe como imagem, vetor ou peça para impressão 3D.</p></div>
      <div className="qr-layout">
        <section className="qr-form-card">
          <div className="select-field qr-mode"><label htmlFor="qr-mode">Tipo de QR Code</label><select id="qr-mode" value={mode} onChange={(event) => { invalidate(); setMode(event.target.value as 'text' | 'pix') }}><option value="text">Texto / link / Pix Copia e Cola</option><option value="pix">Pix com chave</option></select></div>
          {mode === 'text' ? <>
            <label className="qr-input-label" htmlFor="qr-data">Texto ou link</label>
            <textarea id="qr-data" value={value} onChange={(event) => { invalidate(); setValue(event.target.value) }} placeholder="Cole um link, texto ou Pix Copia e Cola completo" maxLength={2953} rows={5} />
            <small>Para uma chave Pix avulsa, selecione “Pix com chave”. Colar só a chave aqui gera um QR de texto, que o banco não reconhece como pagamento.</small>
          </> : <div className="qr-pix-fields">
            <div className="select-field"><label htmlFor="pix-key-type">Tipo de chave Pix</label><select id="pix-key-type" value={pix.keyType} onChange={(event) => { invalidate(); setPix((current) => ({ ...current, keyType: event.target.value as PixKeyType, key: '' })) }}><option value="cpf">CPF</option><option value="cnpj">CNPJ</option><option value="email">E-mail</option><option value="phone">Telefone</option><option value="random">Chave aleatória</option></select></div>
            {pix.keyType === 'phone' ? <>
              <div className="qr-phone-row">
                <div className="select-field"><label htmlFor="pix-phone-country">País / DDI</label><select id="pix-phone-country" value={phoneCountry} onChange={(event) => { invalidate(); setPhoneCountry(event.target.value) }}>{phoneCountries.map((country) => <option key={country.region} value={country.region}>{countryFlag(country.region)} +{country.dialCode} · {country.name}</option>)}</select></div>
                <label className="qr-input-label">Telefone com DDD<input type="tel" inputMode="tel" autoComplete="tel-national" value={pix.key} onChange={(event) => changePix('key', event.target.value)} placeholder="(11) 99999-9999" maxLength={35} /></label>
              </div>
              <small>Digite DDD e telefone. O DDI vem do país selecionado.</small>
            </> : <label className="qr-input-label">Chave Pix<input value={pix.key} onChange={(event) => changePix('key', event.target.value)} placeholder="Chave cadastrada no seu banco" maxLength={90} spellCheck={false} autoCapitalize="none" /></label>}
            <label className="qr-input-label">Valor do Pix (opcional)<input value={pix.amount} onChange={(event) => changePix('amount', event.target.value)} placeholder="Ex.: 25,50" inputMode="decimal" maxLength={13} /></label>
            <small>Deixe o valor em branco para o pagador preencher. O banco consulta a chave cadastrada para identificar o recebedor.</small>
          </div>}
          <div className="qr-dimensions"><label>Largura do STL <div><input aria-label="Largura do STL" type="number" min="10" max="500" step="1" value={width} onChange={(event) => { invalidate(); setWidth(Number(event.target.value)) }} /><span>mm</span></div></label><label>Espessura do STL <div><input aria-label="Espessura do STL" type="number" min="0.5" max="20" step="0.5" value={thickness} onChange={(event) => { invalidate(); setThickness(Number(event.target.value)) }} /><span>mm</span></div></label></div>
          <p className="qr-hint"><Box size={14} />O STL terá uma placa plana e os módulos escuros em relevo.</p>
          <small>A largura é a do desenho. A placa acrescenta uma borda livre ao redor do QR Code.</small>
          {error ? <p className="qr-error" role="alert">{error}</p> : null}
          {notice ? <p className="qr-notice" role="status"><Check size={14} />{notice}</p> : null}
          <button className="button primary qr-generate" onClick={generate} disabled={busy || (mode === 'text' ? !value.trim() : !pix.key.trim())}>{busy ? <LoaderCircle size={16} className="spin" /> : <QrCode size={16} />}Gerar QR Code</button>
          <div className="privacy-note"><ShieldCheck size={17} /><span>Seu conteúdo é processado somente neste navegador.</span></div>
        </section>
        <section className="qr-preview-card" aria-label="Prévia e downloads">
          <div className="qr-preview-top"><strong>Prévia do QR Code</strong><span className={`preview-status ${preview ? 'ready' : ''}`}><span />{preview ? 'Pronto para baixar' : 'Aguardando conteúdo'}</span></div>
          <div className="qr-preview-area">{preview ? <img src={preview} alt="Prévia do QR Code gerado" /> : <div><QrCode size={42} strokeWidth={1.2} /><span>Seu código aparecerá aqui</span></div>}</div>
          <div className="qr-downloads"><button className="button secondary" disabled={!preview} onClick={() => download('png')}><ArrowDownToLine size={15} />PNG</button><button className="button secondary" disabled={!svg} onClick={() => download('svg')}><ArrowDownToLine size={15} />SVG</button><button className="button primary" disabled={!result || busy} onClick={() => download('stl')}><Box size={15} />{busy ? 'Gerando STL…' : 'STL'}</button></div>
          {payload ? <div className="qr-payload"><label className="qr-input-label" htmlFor="pix-payload">Pix Copia e Cola gerado</label><textarea id="pix-payload" value={payload} readOnly rows={4} onFocus={(event) => event.target.select()} /><small>Selecione para copiar. Confira o recebedor no aplicativo do banco antes de confirmar o pagamento.</small></div> : null}
          <small className="qr-export-note">SVG e PNG ficam prontos na geração. O STL é calculado localmente.</small>
          <small className="qr-export-note">Para leitura do STL impresso, use base clara e módulos escuros. Teste a leitura antes de produzir a peça final.</small>
        </section>
      </div>
    </main>
  </div>
}

function dataUrlBlob(url: string): Blob { const [header, data] = url.split(','); const binary = atob(data); const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0)); return new Blob([bytes], { type: header.match(/data:(.*?);/)?.[1] ?? 'image/png' }) }
function saveBlob(blob: Blob, name: string) { const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = name; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000) }
