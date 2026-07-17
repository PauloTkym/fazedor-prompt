import { QUESTIONS } from './questions'

const PROMPT_BLOCK_ORDER = Object.freeze([
  'objetivo',
  'contexto',
  'criterios',
  'restricoes',
  'colaboracao',
  'publicoFormato',
  'parada',
  'verificacao',
])

export const isBlank = (value = '') => value.trim().length === 0
export const isShort = (value = '') => value.trim().length < 24

export function buildPrompt(initialIdea, answers) {
  if (isBlank(initialIdea) || QUESTIONS.some(({ id }) => isBlank(answers?.[id]))) {
    throw new Error('Preencha todas as respostas antes de gerar o prompt.')
  }

  const questionsById = new Map(QUESTIONS.map((question) => [question.id, question]))
  const blocks = PROMPT_BLOCK_ORDER.map((id) => {
    const { heading } = questionsById.get(id)
    const content = id === 'contexto'
      ? `Pedido inicial: ${initialIdea.trim()}\n\n${answers[id].trim()}`
      : answers[id].trim()
    return `## ${heading}\n${content}`
  }).join('\n\n')

  return `Use as instruções abaixo para realizar a tarefa. Concentre-se no resultado e escolha o melhor caminho sem transformar o pedido em microetapas desnecessárias.\n\n${blocks}\n\nAntes de entregar, revise silenciosamente se todos os critérios e restrições foram atendidos. Não invente informações. Se faltar uma decisão que altere materialmente o resultado, pergunte antes de prosseguir. Pare quando houver evidências suficientes para atender aos critérios de sucesso.`
}
