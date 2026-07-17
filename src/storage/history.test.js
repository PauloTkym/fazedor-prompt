import { beforeEach, describe, expect, it } from 'vitest'

import {
  clearDraft,
  clearHistory,
  deletePrompt,
  loadDraft,
  loadHistory,
  saveDraft,
  savePrompt,
} from './history.js'

const HISTORY_KEY = 'fazedor-prompt:history:v1'
const DRAFT_KEY = 'fazedor-prompt:draft:v1'

class MapStorage {
  constructor() {
    this.data = new Map()
  }

  getItem(key) {
    return this.data.has(key) ? this.data.get(key) : null
  }

  setItem(key, value) {
    this.data.set(key, String(value))
  }

  removeItem(key) {
    this.data.delete(key)
  }
}

const record = {
  id: 'prompt-1',
  title: 'Apresentação',
  createdAt: '2026-07-17T12:00:00.000Z',
  initialIdea: 'Criar apresentação',
  answers: { objetivo: 'Criar uma apresentação clara' },
  prompt: 'Texto final',
}

describe('histórico local', () => {
  let storage

  beforeEach(() => {
    storage = new MapStorage()
  })

  it('salva o item mais recente no início e substitui o mesmo id sem duplicar', () => {
    savePrompt(record, storage)
    savePrompt({ ...record, id: 'prompt-2', title: 'Segundo' }, storage)
    const result = savePrompt({ ...record, title: 'Atualizado' }, storage)

    expect(result).toEqual([
      { ...record, title: 'Atualizado' },
      { ...record, id: 'prompt-2', title: 'Segundo' },
    ])
    expect(loadHistory(storage)).toEqual(result)
  })

  it('limita o histórico aos 50 itens mais recentes', () => {
    for (let index = 1; index <= 51; index += 1) {
      savePrompt({ ...record, id: `prompt-${index}`, title: `Prompt ${index}` }, storage)
    }

    const result = loadHistory(storage)

    expect(result).toHaveLength(50)
    expect(result[0].id).toBe('prompt-51')
    expect(result.at(-1).id).toBe('prompt-2')
  })

  it('remove somente o item solicitado', () => {
    savePrompt(record, storage)
    savePrompt({ ...record, id: 'prompt-2' }, storage)
    savePrompt({ ...record, id: 'prompt-3' }, storage)

    const result = deletePrompt('prompt-2', storage)

    expect(result.map(({ id }) => id)).toEqual(['prompt-3', 'prompt-1'])
    expect(loadHistory(storage)).toEqual(result)
  })

  it.each([
    ['JSON inválido', '{'],
    ['valor não-array', JSON.stringify({})],
    ['registro malformado', JSON.stringify([{ ...record, prompt: '' }])],
  ])('retorna lista vazia para %s', (_, storedValue) => {
    storage.setItem(HISTORY_KEY, storedValue)

    expect(loadHistory(storage)).toEqual([])
  })

  it('rejeita registro inválido com a mensagem exata', () => {
    expect(() => savePrompt({ ...record, answers: null }, storage)).toThrow(
      new Error('Prompt inválido.'),
    )
  })
})

describe('rascunho local', () => {
  let storage

  beforeEach(() => {
    storage = new MapStorage()
  })

  it('salva e restaura um rascunho válido', () => {
    const draft = {
      initialIdea: 'Criar apresentação',
      answers: { objetivo: 'Explicar o produto' },
      step: 4,
    }

    saveDraft(draft, storage)

    expect(loadDraft(storage)).toEqual(draft)
  })

  it.each([
    ['JSON inválido', '{'],
    ['valor não-objeto', JSON.stringify([])],
    ['answers não-objeto', JSON.stringify({ initialIdea: '', answers: null, step: 0 })],
    ['step fora do intervalo', JSON.stringify({ initialIdea: '', answers: {}, step: 8 })],
  ])('retorna null para %s', (_, storedValue) => {
    storage.setItem(DRAFT_KEY, storedValue)

    expect(loadDraft(storage)).toBeNull()
  })

  it('rejeita rascunho inválido com a mensagem exata', () => {
    expect(() =>
      saveDraft({ initialIdea: '', answers: {}, step: 1.5 }, storage),
    ).toThrow(new Error('Rascunho inválido.'))
  })
})

describe('limpeza independente', () => {
  it('limpa somente o histórico', () => {
    const storage = new MapStorage()
    storage.setItem(HISTORY_KEY, JSON.stringify([record]))
    storage.setItem(DRAFT_KEY, JSON.stringify({ initialIdea: '', answers: {}, step: 0 }))

    clearHistory(storage)

    expect(storage.getItem(HISTORY_KEY)).toBeNull()
    expect(storage.getItem(DRAFT_KEY)).not.toBeNull()
  })

  it('limpa somente o rascunho', () => {
    const storage = new MapStorage()
    storage.setItem(HISTORY_KEY, JSON.stringify([record]))
    storage.setItem(DRAFT_KEY, JSON.stringify({ initialIdea: '', answers: {}, step: 0 }))

    clearDraft(storage)

    expect(storage.getItem(DRAFT_KEY)).toBeNull()
    expect(storage.getItem(HISTORY_KEY)).not.toBeNull()
  })
})
