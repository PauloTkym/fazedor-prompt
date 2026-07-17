import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import vm from 'node:vm'
import { describe, expect, test, vi } from 'vitest'

const workerSource = readFileSync(resolve('public/sw.js'), 'utf8')

function loadWorker({ caches, fetch = () => Promise.reject(new Error('unexpected fetch')), overrides = {} }) {
  const handlers = {}
  const self = {
    location: { origin: 'https://fazedor.test' },
    clients: { claim: () => Promise.resolve() },
    skipWaiting: () => Promise.resolve(),
    addEventListener(type, handler) {
      handlers[type] = handler
    },
    ...overrides,
  }

  vm.runInNewContext(workerSource, { caches, fetch, self, URL, Promise, Error, setTimeout })
  return handlers
}

describe('service worker', () => {
  test('precacheia no install o HTML e os assets com hash fornecidos pelo build', async () => {
    const addAll = vi.fn(() => Promise.resolve())
    const expected = ['/', '/index.html', '/assets/index-abc123.js', '/assets/index-def456.css']
    const handlers = loadWorker({
      caches: { open: () => Promise.resolve({ addAll }) },
      overrides: { __PRECACHE_MANIFEST__: expected },
    })
    let installPromise

    handlers.install({ waitUntil: (promise) => { installPromise = promise } })
    await installPromise

    expect(addAll).toHaveBeenCalledWith(expected)
  })

  test('mantém a instalação pendente até skipWaiting concluir', async () => {
    let skipCompleted = false
    const handlers = loadWorker({
      caches: { open: () => Promise.resolve({ addAll: () => Promise.resolve() }) },
      overrides: {
        skipWaiting: () => new Promise((resolve) => {
          setTimeout(() => {
            skipCompleted = true
            resolve()
          }, 0)
        }),
      },
    })
    let installPromise

    handlers.install({ waitUntil: (promise) => { installPromise = promise } })
    await installPromise

    expect(skipCompleted).toBe(true)
  })

  test('mantém a ativação pendente até clients.claim concluir', async () => {
    let claimCompleted = false
    const handlers = loadWorker({
      caches: { keys: () => Promise.resolve([]), delete: () => Promise.resolve(true) },
      overrides: {
        clients: {
          claim: () => new Promise((resolve) => {
            setTimeout(() => {
              claimCompleted = true
              resolve()
            }, 0)
          }),
        },
      },
    })
    let activatePromise

    handlers.activate({ waitUntil: (promise) => { activatePromise = promise } })
    await activatePromise

    expect(claimCompleted).toBe(true)
  })

  test('só resolve a resposta de rede depois de persistir o clone no cache', async () => {
    let putCompleted = false
    const response = { ok: true, clone: () => ({ cloned: true }) }
    const request = { method: 'GET', mode: 'cors', url: 'https://fazedor.test/assets/app.js' }
    const handlers = loadWorker({
      caches: {
        match: () => Promise.resolve(undefined),
        open: () => Promise.resolve({
          put: () => new Promise((resolve) => {
            setTimeout(() => {
              putCompleted = true
              resolve()
            }, 0)
          }),
        }),
      },
      fetch: () => Promise.resolve(response),
    })
    let responsePromise

    handlers.fetch({ request, respondWith: (promise) => { responsePromise = promise } })
    const received = await responsePromise

    expect(received).toBe(response)
    expect(putCompleted).toBe(true)
  })
})
