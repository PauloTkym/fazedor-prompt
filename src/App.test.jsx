import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import App from './App'

class MapStorage {
  constructor(entries = []) {
    this.values = new Map(entries)
  }

  getItem(key) {
    return this.values.has(key) ? this.values.get(key) : null
  }

  setItem(key, value) {
    this.values.set(key, String(value))
  }

  removeItem(key) {
    this.values.delete(key)
  }

  clear() {
    this.values.clear()
  }
}

const detailedAnswers = [
  'Criar uma apresentação clara para aprovar o projeto.',
  'A resposta deve terminar com três decisões objetivas.',
  'O projeto está na fase piloto e atende gestores.',
  'Use no máximo oitocentas palavras e fontes confiáveis.',
  'Seja direto e pergunte antes de decisões importantes.',
  'Escreva para gestores não técnicos em cinco tópicos.',
  'Pare ao cobrir os critérios e declare qualquer lacuna.',
  'Confira o público, o formato, as fontes e as restrições.',
]

function renderApp(overrides = {}) {
  const storage = overrides.storage ?? new MapStorage()
  const clipboard = overrides.clipboard ?? { writeText: vi.fn().mockResolvedValue() }
  const confirmAction = overrides.confirmAction ?? vi.fn(() => true)
  const idFactory = overrides.idFactory ?? vi.fn(() => 'prompt-1')

  render(
    <App
      storage={storage}
      clipboard={clipboard}
      idFactory={idFactory}
      now={() => '2026-07-17T12:00:00.000Z'}
      confirmAction={confirmAction}
    />,
  )

  return { storage, clipboard, confirmAction, idFactory }
}

async function startWizard(user, idea = 'Preciso apresentar um novo projeto ao conselho.') {
  await user.type(screen.getByLabelText('Sua ideia'), idea)
  await user.click(screen.getByRole('button', { name: 'Começar' }))
}

async function answerQuestions(user, answers = detailedAnswers) {
  for (const answer of answers) {
    const field = screen.getByLabelText('Sua resposta')
    fireEvent.change(field, { target: { value: answer } })
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
  }
}

describe('App', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  test('mantém a ideia vazia no início e mostra o erro', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(screen.getByRole('button', { name: 'Começar' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Escreva sua ideia antes de começar.')
    expect(screen.getByLabelText('Sua ideia')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText('Sua ideia')).toHaveAttribute('aria-describedby', 'initial-idea-error')
    expect(screen.getByRole('alert')).toHaveAttribute('id', 'initial-idea-error')
    expect(screen.getByRole('heading', { name: 'Transforme sua ideia em um prompt claro' })).toBeInTheDocument()
  })

  test('associa o erro de resposta vazia ao campo do wizard', async () => {
    const user = userEvent.setup()
    renderApp()
    await startWizard(user)

    await user.click(screen.getByRole('button', { name: 'Continuar' }))

    const field = screen.getByLabelText('Sua resposta')
    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(field).toHaveAttribute('aria-describedby', 'answer-example answer-error')
    expect(screen.getByRole('alert')).toHaveAttribute('id', 'answer-error')
  })

  test('percorre as oito perguntas e gera o prompt final', async () => {
    const user = userEvent.setup()
    renderApp()
    await startWizard(user)

    await answerQuestions(user)

    expect(screen.getByRole('heading', { name: 'Seu prompt está pronto' })).toBeInTheDocument()
    expect(screen.getByLabelText('Prompt final').value).toContain('## Objetivo')
    expect(screen.getByLabelText('Prompt final').value).toContain('## Verificação antes da entrega')
  })

  test('permite confirmar uma resposta curta e avançar', async () => {
    const user = userEvent.setup()
    renderApp()
    await startWizard(user)

    await user.type(screen.getByLabelText('Sua resposta'), 'Resposta curta')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))

    expect(screen.getByText('Sua resposta está curta. Quer detalhar um pouco mais?')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Continuar mesmo assim' }))
    expect(screen.getByText('Pergunta 2 de 8')).toBeInTheDocument()
  })

  test('anuncia o aviso de resposta curta e move o foco para a confirmação', async () => {
    const user = userEvent.setup()
    renderApp()
    await startWizard(user)

    await user.type(screen.getByLabelText('Sua resposta'), 'Resposta curta')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Sua resposta está curta. Quer detalhar um pouco mais?',
    )
    expect(screen.getByRole('button', { name: 'Continuar mesmo assim' })).toHaveFocus()
  })

  test('devolve o foco à resposta quando a pessoa escolhe detalhar', async () => {
    const user = userEvent.setup()
    renderApp()
    await startWizard(user)
    const field = screen.getByLabelText('Sua resposta')
    await user.type(field, 'Resposta curta')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))

    await user.click(screen.getByRole('button', { name: 'Quero detalhar' }))

    expect(field).toHaveFocus()
  })

  test('preserva a resposta ao voltar para uma pergunta anterior', async () => {
    const user = userEvent.setup()
    renderApp()
    await startWizard(user)

    await user.type(screen.getByLabelText('Sua resposta'), detailedAnswers[0])
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await user.click(screen.getByRole('button', { name: 'Voltar' }))

    expect(screen.getByLabelText('Sua resposta')).toHaveValue(detailedAnswers[0])
  })

  test('edita respostas e remonta o prompt ao concluir novamente', async () => {
    const user = userEvent.setup()
    renderApp()
    await startWizard(user)
    await answerQuestions(user)

    await user.click(screen.getByRole('button', { name: 'Editar respostas' }))
    const changedAnswer = 'Criar uma apresentação revisada para aprovar o projeto.'
    fireEvent.change(screen.getByLabelText('Sua resposta'), { target: { value: changedAnswer } })
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    for (let index = 1; index < detailedAnswers.length; index += 1) {
      await user.click(screen.getByRole('button', { name: 'Continuar' }))
    }

    expect(screen.getByLabelText('Prompt final').value).toContain(changedAnswer)
  })

  test('copia o prompt e anuncia sucesso', async () => {
    const user = userEvent.setup()
    const { clipboard } = renderApp()
    await startWizard(user)
    await answerQuestions(user)

    const prompt = screen.getByLabelText('Prompt final').value
    await user.click(screen.getByRole('button', { name: 'Copiar prompt' }))

    expect(clipboard.writeText).toHaveBeenCalledWith(prompt)
    expect(screen.getByRole('status')).toHaveTextContent('Prompt copiado.')
  })

  test('salva com dependências injetadas e abre o registro do histórico', async () => {
    const user = userEvent.setup()
    renderApp()
    await startWizard(user)
    await answerQuestions(user)

    await user.click(screen.getByRole('button', { name: 'Salvar no histórico' }))
    expect(screen.getByRole('status')).toHaveTextContent('Prompt salvo no histórico.')
    await user.click(screen.getByRole('button', { name: 'Histórico' }))

    const item = screen.getByRole('listitem')
    expect(item).toHaveTextContent('Preciso apresentar um novo projeto ao conselho.')
    expect(item).toHaveTextContent('17/07/2026')
    await user.click(within(item).getByRole('button', { name: 'Abrir' }))
    expect(screen.getByRole('heading', { name: 'Seu prompt está pronto' })).toBeInTheDocument()
  })

  test('edita um registro salvo e atualiza o mesmo ID sem feedback antigo', async () => {
    const user = userEvent.setup()
    const idFactory = vi.fn(() => 'prompt-1')
    const { storage } = renderApp({ idFactory })
    await startWizard(user)
    await answerQuestions(user)
    await user.click(screen.getByRole('button', { name: 'Salvar no histórico' }))

    await user.click(screen.getByRole('button', { name: 'Editar respostas' }))
    fireEvent.change(screen.getByLabelText('Sua resposta'), {
      target: { value: 'Objetivo revisado com detalhes suficientes para aprovação.' },
    })
    for (let index = 0; index < detailedAnswers.length; index += 1) {
      await user.click(screen.getByRole('button', { name: 'Continuar' }))
    }

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Salvar no histórico' }))
    await user.click(screen.getByRole('button', { name: 'Histórico' }))

    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(JSON.parse(storage.getItem('fazedor-prompt:history:v1'))[0].id).toBe('prompt-1')
    expect(idFactory).toHaveBeenCalledTimes(1)
  })

  test('abre e seleciona o prompt para cópia manual quando o clipboard falha no histórico', async () => {
    const user = userEvent.setup()
    const clipboard = { writeText: vi.fn().mockRejectedValue(new Error('indisponível')) }
    renderApp({ storage: historyStorage(), clipboard })
    await user.click(screen.getByRole('button', { name: 'Histórico' }))

    await user.click(screen.getByRole('button', { name: 'Copiar' }))

    const promptField = screen.getByLabelText('Prompt final')
    expect(screen.getByRole('heading', { name: 'Seu prompt está pronto' })).toBeInTheDocument()
    expect(promptField).toHaveFocus()
    expect(promptField.selectionStart).toBe(0)
    expect(promptField.selectionEnd).toBe(promptField.value.length)
    expect(screen.getByRole('status')).toHaveTextContent('Não foi possível copiar automaticamente. Use Ctrl+C.')
  })

  test('preserva exclusão cancelada e remove quando confirmada', async () => {
    const user = userEvent.setup()
    const confirmAction = vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(true)
    renderApp({
      storage: historyStorage(),
      confirmAction,
    })
    await user.click(screen.getByRole('button', { name: 'Histórico' }))

    await user.click(screen.getByRole('button', { name: 'Excluir' }))
    expect(screen.getByRole('listitem')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Excluir' }))

    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
    expect(screen.getByText('Você ainda não salvou nenhum prompt.')).toBeInTheDocument()
  })

  test('limpa o histórico confirmado e exibe o estado vazio', async () => {
    const user = userEvent.setup()
    renderApp({ storage: historyStorage() })
    await user.click(screen.getByRole('button', { name: 'Histórico' }))

    await user.click(screen.getByRole('button', { name: 'Limpar histórico' }))

    expect(screen.getByText('Você ainda não salvou nenhum prompt.')).toBeInTheDocument()
  })

  test('restaura um rascunho válido diretamente no wizard', () => {
    const storage = new MapStorage([
      [
        'fazedor-prompt:draft:v1',
        JSON.stringify({
          initialIdea: 'Uma ideia recuperada',
          answers: { objetivo: detailedAnswers[0] },
          step: 1,
        }),
      ],
    ])

    renderApp({ storage })

    expect(screen.getByText('Pergunta 2 de 8')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2')
  })
})

function historyStorage() {
  const record = {
    id: 'prompt-1',
    title: 'Ideia salva',
    createdAt: '2026-07-17T12:00:00.000Z',
    initialIdea: 'Ideia salva',
    answers: Object.fromEntries(
      ['objetivo', 'criterios', 'contexto', 'restricoes', 'colaboracao', 'publicoFormato', 'parada', 'verificacao'].map(
        (id, index) => [id, detailedAnswers[index]],
      ),
    ),
    prompt: 'Prompt previamente salvo',
  }

  return new MapStorage([['fazedor-prompt:history:v1', JSON.stringify([record])]])
}
