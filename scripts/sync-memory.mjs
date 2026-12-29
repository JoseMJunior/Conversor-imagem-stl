import { createHash } from 'node:crypto'
import { lstat, mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, isAbsolute, join, parse, posix, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = fileURLToPath(new URL('../', import.meta.url))
const markerName = '.image-to-stl-memory.json'
const digest = (content) => createHash('sha256').update(content).digest('hex')
const normalize = (content) => content.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')

async function readOptional(path) {
  try {
    const info = await lstat(path)
    if (!info.isFile() || info.isSymbolicLink()) throw new Error(`Arquivo não regular: ${path}`)
    return await readFile(path, 'utf8')
  } catch (error) {
    if (error.code === 'ENOENT') return null
    throw error
  }
}

function safeRelative(path) {
  return typeof path === 'string' && path.length > 0 && !isAbsolute(path) && !path.includes('\\') &&
    !path.includes(':') && path.split('/').every((part) => part !== '..' && part !== '.' && part !== '')
}

function validateCanvas(canvas, targets) {
  if (!Array.isArray(canvas.nodes) || !Array.isArray(canvas.edges)) throw new Error('Canvas sem nodes/edges.')
  const ids = new Set()
  for (const item of [...canvas.nodes, ...canvas.edges]) {
    if (!/^[a-f0-9]{16}$/.test(item.id) || ids.has(item.id)) throw new Error('Canvas com ID inválido ou duplicado.')
    ids.add(item.id)
  }
  const nodes = new Set(canvas.nodes.map((node) => node.id))
  for (const node of canvas.nodes) {
    if (!['text', 'file', 'link', 'group'].includes(node.type) || !['x', 'y', 'width', 'height'].every((key) => Number.isFinite(node[key])) || node.width <= 0 || node.height <= 0) throw new Error('Canvas com nó inválido.')
    if (node.type === 'file' && !targets.has(node.file)) throw new Error(`Canvas com arquivo ausente: ${node.file}`)
    if (node.type === 'text' && typeof node.text !== 'string') throw new Error('Canvas sem texto.')
    if (node.type === 'link' && !/^https?:\/\//.test(node.url)) throw new Error('Canvas com URL inválida.')
  }
  for (const edge of canvas.edges) {
    if (!nodes.has(edge.fromNode) || !nodes.has(edge.toNode)) throw new Error('Canvas com conexão a nó ausente.')
    for (const key of ['fromSide', 'toSide']) if (edge[key] && !['top', 'right', 'bottom', 'left'].includes(edge[key])) throw new Error('Canvas com lado inválido.')
  }
}

export async function buildVaultFiles(root) {
  const manifest = JSON.parse(normalize(await readFile(join(root, 'docs/obsidian/manifest.json'), 'utf8')))
  if (manifest.project !== 'image-to-stl' || !Array.isArray(manifest.files) || !manifest.files.length) throw new Error('Manifesto de memória inválido.')
  const sources = new Map(), targets = new Set(), names = new Set()
  for (const entry of manifest.files) {
    if (!safeRelative(entry.source) || !safeRelative(entry.target) || entry.target.includes('/') || !/\.(md|canvas)$/.test(entry.target)) throw new Error('Caminho inválido no manifesto.')
    const name = entry.target.toLowerCase()
    if (names.has(name) || sources.has(entry.source)) throw new Error('Caminho duplicado no manifesto.')
    sources.set(entry.source, entry.target)
    names.add(name); targets.add(entry.target)
  }
  const files = new Map()
  for (const entry of manifest.files) {
    let content = normalize(await readFile(join(root, entry.source), 'utf8'))
    if (entry.target.endsWith('.canvas')) {
      validateCanvas(JSON.parse(content), targets)
    } else {
      const frontmatter = content.match(/^---\n([\s\S]*?)\n---\n/)?.[1]
      if (!frontmatter || !['source', 'evidence', 'last_verified', 'invalidate_when'].every((key) => new RegExp(`^${key}: .+`, 'm').test(frontmatter))) throw new Error(`Metadados incompletos em ${entry.source}`)
      content = content.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (original, label, href) => {
        if (/^(https?:|mailto:|#)/.test(href)) return original
        const [path, anchor] = href.split('#')
        const source = posix.normalize(posix.join(posix.dirname(entry.source), decodeURIComponent(path)))
        const target = sources.get(source)
        if (!target) throw new Error(`Link sem destino gerenciado em ${entry.source}: ${href}`)
        const note = target.replace(/\.md$/, '') + (anchor ? `#${anchor}` : '')
        return `[[${note}${label === note ? '' : `|${label}`}]]`
      })
    }
    files.set(entry.target, content)
  }
  return files
}

export async function syncVault({ root = projectRoot, vault, check = false }) {
  if (typeof vault !== 'string' || !isAbsolute(vault)) throw new Error('Informe o caminho absoluto do vault em .memory.local.json ou --vault.')
  root = resolve(root)
  vault = resolve(vault)
  const withinRepo = relative(root, vault)
  if (vault === parse(vault).root || !withinRepo || (!withinRepo.startsWith(`..${sep}`) && withinRepo !== '..' && !isAbsolute(withinRepo))) throw new Error('O vault deve ficar fora do repositório e não pode ser a raiz do disco.')
  try {
    const info = await lstat(vault)
    if (!info.isDirectory() || info.isSymbolicLink()) throw new Error('O vault deve ser um diretório regular.')
  } catch (error) { if (error.code !== 'ENOENT') throw error }

  const files = await buildVaultFiles(root)
  const previousText = await readOptional(join(vault, markerName))
  const previous = previousText === null ? { project: 'image-to-stl', hashes: {} } : JSON.parse(previousText)
  if (previous.project !== 'image-to-stl' || !previous.hashes || typeof previous.hashes !== 'object' || Array.isArray(previous.hashes)) throw new Error('Controle de memória inválido; preserve o vault e reconcilie o arquivo de controle.')
  const changed = [], conflicts = []
  for (const [name, content] of files) {
    const current = await readOptional(join(vault, name))
    if (current !== content) {
      changed.push(name)
      if (current !== null && digest(current) !== previous.hashes[name]) conflicts.push(name)
    }
  }
  if (conflicts.length) throw new Error(`Conflito: notas editadas no vault não serão sobrescritas: ${conflicts.join(', ')}. Reconcilie as notas com suas fontes antes de sincronizar.`)

  const configDefaults = new Map([
    ['app.json', { useMarkdownLinks: false, newLinkFormat: 'shortest', alwaysUpdateLinks: true }],
    ['core-plugins.json', { 'file-explorer': true, 'global-search': true, switcher: true, graph: true, backlink: true, canvas: true, 'outgoing-link': true, 'tag-pane': true, properties: true, 'page-preview': true, 'command-palette': true, outline: true, 'file-recovery': true }]
  ])
  // Preflight the configuration folder too, before touching managed notes.
  try {
    const info = await lstat(join(vault, '.obsidian'))
    if (!info.isDirectory() || info.isSymbolicLink()) throw new Error('A configuração .obsidian deve ser um diretório regular.')
  } catch (error) { if (error.code !== 'ENOENT') throw error }
  const missingConfig = []
  for (const name of configDefaults.keys()) if (await readOptional(join(vault, '.obsidian', name)) === null) missingConfig.push(name)
  if (check) return { changed, initialized: previousText !== null && missingConfig.length === 0 }

  await mkdir(join(vault, '.obsidian'), { recursive: true })
  for (const name of changed) await writeFile(join(vault, name), files.get(name), 'utf8')
  for (const name of missingConfig) await writeFile(join(vault, '.obsidian', name), JSON.stringify(configDefaults.get(name), null, 2) + '\n', { encoding: 'utf8', flag: 'wx' })
  for (const [name, content] of files) if (await readFile(join(vault, name), 'utf8') !== content) throw new Error(`Falha na leitura de volta: ${name}`)
  await writeFile(join(vault, markerName), JSON.stringify({ project: 'image-to-stl', syncedAt: new Date().toISOString(), hashes: Object.fromEntries([...files].map(([name, content]) => [name, digest(content)])) }, null, 2) + '\n', 'utf8')
  return { changed, initialized: true }
}

async function main() {
  const args = process.argv.slice(2)
  let vault, check = false, validate = false
  for (let index = 0; index < args.length; index++) {
    if (args[index] === '--vault') vault = args[++index]
    else if (args[index] === '--check') check = true
    else if (args[index] === '--validate') validate = true
    else throw new Error(`Argumento desconhecido: ${args[index]}`)
  }
  if (validate) {
    const files = await buildVaultFiles(projectRoot)
    console.log(`Documentação válida: ${files.size} arquivos, metadados, links e Canvas conferidos.`)
    return
  }
  if (!vault) {
    const configText = await readOptional(join(projectRoot, '.memory.local.json'))
    if (configText !== null) vault = JSON.parse(normalize(configText)).vaultPath
  }
  const result = await syncVault({ vault, check })
  if (check && (result.changed.length || !result.initialized)) {
    console.error(`Memória pendente: ${result.changed.join(', ') || 'inicialização do vault'}. Execute npm run memory:sync.`)
    process.exitCode = 1
  } else console.log(`${check ? 'Memória conferida' : 'Memória sincronizada e relida'}: ${result.changed.length} arquivos alterados em ${vault}.`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => { console.error(error.message); process.exitCode = 1 })
}
