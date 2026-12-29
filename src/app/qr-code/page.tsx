'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import QRCode from 'qrcode'
import { ArrowDownToLine, ArrowLeft, Box, Check, LoaderCircle, QrCode, ShieldCheck } from 'lucide-react'
import { DEFAULT_OPTIONS } from '../../shared/types'
import type { ConversionResult, WorkerResponse } from '../../shared/types'

const qrOptions = { errorCorrectionLevel: 'M' as const, margin: 4, color: { dark: '#000000', light: '#ffffff' } }

export default function QrCodePage() {
  const [value, setValue] = useState('')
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
    return () => { instance.terminate(); worker.current = null }
  }, [])

  async function generate() {
    const text = value.trim()
    if (!text) { setError('Digite um texto ou link para gerar o QR Code.'); return }
    if (!Number.isFinite(width) || width <= 0 || width > 10000 || !Number.isFinite(thickness) || thickness <= 0 || thickness > 10000) { setError('Informe largura e espessura maiores que zero e até 10.000 mm.'); return }
    setBusy(true); setError(''); setNotice(''); setResult(null)
    const id = ++sequence.current
    try {
      const dataUrl = await QRCode.toDataURL(text, { ...qrOptions, width: 512 })
      const vector = await QRCode.toString(text, { ...qrOptions, type: 'svg' })
      const response = await fetch(dataUrl)
      const bitmap = await createImageBitmap(await response.blob())
      const canvas = document.createElement('canvas')
      canvas.width = bitmap.width; canvas.height = bitmap.height
      const context = canvas.getContext('2d', { willReadFrequently: true })
      if (!context) throw new Error('Não foi possível preparar a imagem do QR Code.')
      context.drawImage(bitmap, 0, 0); bitmap.close()
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height)
      setPreview(dataUrl); setSvg(vector)
      worker.current?.postMessage({ id, image: { width: canvas.width, height: canvas.height, data: pixels.data }, options: { ...DEFAULT_OPTIONS, mode: 'dark', width, thickness, simplify: 0, base: true, baseThickness: 1, baseMargin: 2 } })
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
          <label className="qr-input-label" htmlFor="qr-data">Texto ou link</label>
          <textarea id="qr-data" value={value} onChange={(event) => setValue(event.target.value)} placeholder="Cole um link ou digite qualquer texto" maxLength={2953} rows={5} />
          <small>O conteúdo fica no seu navegador. Textos muito longos podem exceder o limite do QR Code.</small>
          <div className="qr-dimensions"><label>Largura do STL <div><input aria-label="Largura do STL" type="number" min="10" max="500" step="1" value={width} onChange={(event) => setWidth(Number(event.target.value))} /><span>mm</span></div></label><label>Espessura do STL <div><input aria-label="Espessura do STL" type="number" min="0.5" max="20" step="0.5" value={thickness} onChange={(event) => setThickness(Number(event.target.value))} /><span>mm</span></div></label></div>
          <p className="qr-hint"><Box size={14} />O STL terá uma placa plana e os módulos escuros em relevo.</p>
          {error ? <p className="qr-error" role="alert">{error}</p> : null}
          {notice ? <p className="qr-notice" role="status"><Check size={14} />{notice}</p> : null}
          <button className="button primary qr-generate" onClick={generate} disabled={busy || !value.trim()}>{busy ? <LoaderCircle size={16} className="spin" /> : <QrCode size={16} />}Gerar QR Code</button>
          <div className="privacy-note"><ShieldCheck size={17} /><span>Seu conteúdo é processado somente neste navegador.</span></div>
        </section>
        <section className="qr-preview-card" aria-label="Prévia e downloads">
          <div className="qr-preview-top"><strong>Prévia do QR Code</strong><span className={`preview-status ${preview ? 'ready' : ''}`}><span />{preview ? 'Pronto para baixar' : 'Aguardando conteúdo'}</span></div>
          <div className="qr-preview-area">{preview ? <img src={preview} alt="Prévia do QR Code gerado" /> : <div><QrCode size={42} strokeWidth={1.2} /><span>Seu código aparecerá aqui</span></div>}</div>
          <div className="qr-downloads"><button className="button secondary" disabled={!preview} onClick={() => download('png')}><ArrowDownToLine size={15} />PNG</button><button className="button secondary" disabled={!svg} onClick={() => download('svg')}><ArrowDownToLine size={15} />SVG</button><button className="button primary" disabled={!result || busy} onClick={() => download('stl')}><Box size={15} />{busy ? 'Gerando STL…' : 'STL'}</button></div>
          <small className="qr-export-note">SVG e PNG ficam prontos na geração. O STL é calculado localmente.</small>
        </section>
      </div>
    </main>
  </div>
}

function dataUrlBlob(url: string): Blob { const [header, data] = url.split(','); const binary = atob(data); const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0)); return new Blob([bytes], { type: header.match(/data:(.*?);/)?.[1] ?? 'image/png' }) }
function saveBlob(blob: Blob, name: string) { const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = name; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000) }
