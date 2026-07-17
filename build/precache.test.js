import { describe, expect, test } from 'vitest'
import { createPrecacheEntries } from './precache.js'

describe('manifesto de precache', () => {
  test('inclui o HTML e todos os arquivos emitidos pelo Vite sem duplicar', () => {
    const manifest = {
      'index.html': {
        file: 'assets/index-a1b2.js',
        css: ['assets/index-c3d4.css'],
        assets: ['assets/logo-e5f6.svg'],
      },
      'lazy.js': { file: 'assets/lazy-g7h8.js', css: ['assets/index-c3d4.css'] },
    }

    expect(createPrecacheEntries(manifest)).toEqual([
      '/',
      '/index.html',
      '/assets/index-a1b2.js',
      '/assets/index-c3d4.css',
      '/assets/logo-e5f6.svg',
      '/assets/lazy-g7h8.js',
    ])
  })
})
