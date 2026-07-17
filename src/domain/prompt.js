import { QUESTIONS } from './questions'

export const isBlank = (value = '') => value.trim().length === 0
export const isShort = (value = '') => value.trim().length < 24

export function buildPrompt(initialIdea, answers) {
  if (isBlank(initialIdea) || QUESTIONS.some(({ id }) => isBlank(answers?.[id]))) {
    throw new Error('Preencha todas as respostas antes de gerar o prompt.')
  }

  const blocks = QUESTIONS.map(
    ({ id, heading }) => `## ${heading}\n${answers[id].trim()}`,
  ).join('\n\n')

  return `Use as instruções abaixo para realizar a tarefa. Concentre-se no resultado e escolha o melhor caminho sem transformar o pedido em microetapas desnecessárias.\n\n## Contexto inicial\n${initialIdea.trim()}\n\n${blocks}\n\nAntes de entregar, revise silenciosamente se todos os critérios e restrições foram atendidos. Não invente informações. Se faltar uma decisão que altere materialmente o resultado, pergunte antes de prosseguir. Pare quando houver evidências suficientes para atender aos critérios de sucesso.`
}
