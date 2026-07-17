import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const PRECACHE_EXPRESSION = "self.__PRECACHE_MANIFEST__ || ['/', '/index.html']"

export function createPrecacheEntries(manifest) {
  const entries = new Set(['/', '/index.html'])

  for (const chunk of Object.values(manifest)) {
    for (const file of [chunk.file, ...(chunk.css ?? []), ...(chunk.assets ?? [])]) {
      if (file) entries.add(`/${file}`)
    }
  }

  return [...entries]
}

export function injectPrecacheManifest(outDir) {
  const manifestPath = resolve(outDir, '.vite/manifest.json')
  const workerPath = resolve(outDir, 'sw.js')
  const entries = createPrecacheEntries(JSON.parse(readFileSync(manifestPath, 'utf8')))
  const worker = readFileSync(workerPath, 'utf8')

  if (!worker.includes(PRECACHE_EXPRESSION)) {
    throw new Error('Marcador de precache não encontrado no service worker.')
  }

  writeFileSync(workerPath, worker.replace(PRECACHE_EXPRESSION, JSON.stringify(entries)))
}

export function precacheManifestPlugin(outDir = 'dist') {
  return {
    name: 'fazedor-prompt-precache-manifest',
    closeBundle() {
      injectPrecacheManifest(outDir)
    },
  }
}
