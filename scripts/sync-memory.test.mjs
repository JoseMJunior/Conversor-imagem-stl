import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { buildVaultFiles, syncVault } from './sync-memory.mjs'

async function fixture(t) {
  const base = await mkdtemp(join(tmpdir(), 'image-to-stl-memory-'))
  t.after(() => rm(base, { recursive: true, force: true }))
  const root = join(base, 'repo'), vault = join(base, 'vault')
  await mkdir(join(root, 'docs/obsidian'), { recursive: true })
  const note = (text) => `---\nsource: "fixture"\nevidence: "test fixture"\nlast_verified: 2026-12-28\ninvalidate_when: "fixture changed"\n---\n\n${text}\n`
  await writeFile(join(root, 'docs/start.md'), note('# Start\n\n[Map](architecture.md) and [Canvas](architecture.canvas).'))
  await writeFile(join(root, 'docs/architecture.md'), note('# Architecture\n\n[Start](start.md).'))
  await writeFile(join(root, 'docs/architecture.canvas'), JSON.stringify({ nodes: [{ id: '0000000000000001', type: 'file', file: 'Arquitetura.md', x: 0, y: 0, width: 300, height: 200 }], edges: [] }))
  const manifest = { project: 'image-to-stl', files: [
    { source: 'docs/start.md', target: 'Inicio.md' },
    { source: 'docs/architecture.md', target: 'Arquitetura.md' },
    { source: 'docs/architecture.canvas', target: 'Arquitetura.canvas' }
  ] }
  const manifestPath = join(root, 'docs/obsidian/manifest.json')
  await writeFile(manifestPath, JSON.stringify(manifest))
  return { root, vault, manifest, manifestPath, note }
}

test('creates a vault, converts links and verifies its files by read-back', async (t) => {
  const { root, vault } = await fixture(t)
  const result = await syncVault({ root, vault })
  assert.equal(result.changed.length, 3)
  assert.match(await readFile(join(vault, 'Inicio.md'), 'utf8'), /\[\[Arquitetura\|Map\]\]/)
  assert.match(await readFile(join(vault, 'Inicio.md'), 'utf8'), /\[\[Arquitetura.canvas\|Canvas\]\]/)
  assert.ok(JSON.parse(await readFile(join(vault, '.obsidian/app.json'), 'utf8')))
  assert.deepEqual((await syncVault({ root, vault, check: true })).changed, [])
})

test('updates managed notes while preserving personal notes and Obsidian settings', async (t) => {
  const { root, vault, note } = await fixture(t)
  await syncVault({ root, vault })
  await writeFile(join(vault, 'Pessoal.md'), '# Only mine')
  await writeFile(join(vault, '.obsidian/app.json'), '{"customSetting":true}')
  await writeFile(join(root, 'docs/architecture.md'), note('# Updated architecture'))
  assert.deepEqual((await syncVault({ root, vault })).changed, ['Arquitetura.md'])
  assert.equal(await readFile(join(vault, 'Pessoal.md'), 'utf8'), '# Only mine')
  assert.equal(await readFile(join(vault, '.obsidian/app.json'), 'utf8'), '{"customSetting":true}')
})

test('check mode does not write anything and reports stale notes', async (t) => {
  const { root, vault, note } = await fixture(t)
  await syncVault({ root, vault })
  const original = await readFile(join(vault, 'Arquitetura.md'), 'utf8')
  await writeFile(join(root, 'docs/architecture.md'), note('# New'))
  assert.deepEqual((await syncVault({ root, vault, check: true })).changed, ['Arquitetura.md'])
  assert.equal(await readFile(join(vault, 'Arquitetura.md'), 'utf8'), original)
})

test('blocks manual edits before modifying any managed note', async (t) => {
  const { root, vault, note } = await fixture(t)
  await syncVault({ root, vault })
  await writeFile(join(vault, 'Arquitetura.md'), '# Personal edits')
  const original = await readFile(join(vault, 'Inicio.md'), 'utf8')
  await writeFile(join(root, 'docs/start.md'), note('# New source'))
  await assert.rejects(syncVault({ root, vault }), /conflito/i)
  assert.equal(await readFile(join(vault, 'Arquitetura.md'), 'utf8'), '# Personal edits')
  assert.equal(await readFile(join(vault, 'Inicio.md'), 'utf8'), original)
})

test('refuses an existing unowned file with the same name', async (t) => {
  const { root, vault } = await fixture(t)
  await mkdir(vault)
  await writeFile(join(vault, 'Inicio.md'), '# Existing note')
  await assert.rejects(syncVault({ root, vault }), /conflito/i)
  assert.equal(await readFile(join(vault, 'Inicio.md'), 'utf8'), '# Existing note')
})

test('rejects path traversal and duplicate target names in the manifest', async (t) => {
  const { root, manifest, manifestPath } = await fixture(t)
  manifest.files[0].target = '../escape.md'
  await writeFile(manifestPath, JSON.stringify(manifest))
  await assert.rejects(buildVaultFiles(root), /caminho/i)
  manifest.files[0].target = 'arquitetura.md'
  await writeFile(manifestPath, JSON.stringify(manifest))
  await assert.rejects(buildVaultFiles(root), /duplicado/i)
})

test('rejects missing metadata, unresolved links and invalid Canvas references', async (t) => {
  const { root, note } = await fixture(t)
  await writeFile(join(root, 'docs/start.md'), '# Missing metadata')
  await assert.rejects(buildVaultFiles(root), /metadados/i)
  await writeFile(join(root, 'docs/start.md'), note('[Missing](missing.md)'))
  await assert.rejects(buildVaultFiles(root), /link/i)
  await writeFile(join(root, 'docs/start.md'), note('# Start'))
  await writeFile(join(root, 'docs/architecture.canvas'), JSON.stringify({ nodes: [], edges: [{ id: '0000000000000002', fromNode: 'missing', toNode: 'missing' }] }))
  await assert.rejects(buildVaultFiles(root), /canvas/i)
})

test('rejects a relative vault and a vault inside the repository', async (t) => {
  const { root } = await fixture(t)
  await assert.rejects(syncVault({ root, vault: 'relative' }), /absoluto/i)
  await assert.rejects(syncVault({ root, vault: join(root, 'notes') }), /repositório/i)
})
