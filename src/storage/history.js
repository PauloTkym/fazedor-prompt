const HISTORY_KEY = 'fazedor-prompt:history:v1'
const DRAFT_KEY = 'fazedor-prompt:draft:v1'
const HISTORY_LIMIT = 50

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0
}

function isValidRecord(record) {
  return (
    isObject(record) &&
    isNonEmptyString(record.id) &&
    isNonEmptyString(record.title) &&
    isNonEmptyString(record.createdAt) &&
    isNonEmptyString(record.initialIdea) &&
    isObject(record.answers) &&
    isNonEmptyString(record.prompt)
  )
}

function isValidDraft(draft) {
  return (
    isObject(draft) &&
    typeof draft.initialIdea === 'string' &&
    isObject(draft.answers) &&
    Number.isInteger(draft.step) &&
    draft.step >= 0 &&
    draft.step <= 7
  )
}

export function loadHistory(storage = window.localStorage) {
  try {
    const history = JSON.parse(storage.getItem(HISTORY_KEY))
    return Array.isArray(history) && history.every(isValidRecord) ? history : []
  } catch {
    return []
  }
}

export function savePrompt(record, storage = window.localStorage) {
  if (!isValidRecord(record)) {
    throw new Error('Prompt inválido.')
  }

  const history = loadHistory(storage).filter(({ id }) => id !== record.id)
  const updatedHistory = [record, ...history].slice(0, HISTORY_LIMIT)
  storage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory))
  return updatedHistory
}

export function deletePrompt(id, storage = window.localStorage) {
  const updatedHistory = loadHistory(storage).filter((record) => record.id !== id)
  storage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory))
  return updatedHistory
}

export function clearHistory(storage = window.localStorage) {
  storage.removeItem(HISTORY_KEY)
}

export function loadDraft(storage = window.localStorage) {
  try {
    const draft = JSON.parse(storage.getItem(DRAFT_KEY))
    return isValidDraft(draft) ? draft : null
  } catch {
    return null
  }
}

export function saveDraft(draft, storage = window.localStorage) {
  if (!isValidDraft(draft)) {
    throw new Error('Rascunho inválido.')
  }

  storage.setItem(DRAFT_KEY, JSON.stringify(draft))
}

export function clearDraft(storage = window.localStorage) {
  storage.removeItem(DRAFT_KEY)
}
