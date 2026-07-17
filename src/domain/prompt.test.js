import { describe, expect, it } from 'vitest'
import { buildPrompt, isBlank, isShort } from './prompt'
import { QUESTIONS } from './questions'

const expectedQuestions = [
  { id: 'objetivo', heading: 'Objetivo', title: 'Qual resultado você quer alcançar?', help: 'Descreva o destino ou a transformação desejada.', example: 'Ex.: criar uma apresentação que ajude gestores a aprovar o projeto.' },
  { id: 'criterios', heading: 'Critérios de sucesso', title: 'Como saberemos que a resposta ficou boa?', help: 'Use sinais verificáveis de qualidade.', example: 'Ex.: caber em 10 minutos e terminar com três decisões claras.' },
  { id: 'contexto', heading: 'Contexto', title: 'Que informações de fundo a IA precisa conhecer?', help: 'Inclua somente o que influencia o resultado.', example: 'Ex.: o projeto está na fase piloto e ainda não possui dados anuais.' },
  { id: 'restricoes', heading: 'Restrições', title: 'Quais limites são inegociáveis?', help: 'Informe prazos, proibições, fontes ou limites de escopo.', example: 'Ex.: não ultrapassar 800 palavras nem usar dados sem fonte.' },
  { id: 'colaboracao', heading: 'Personalidade e estilo de colaboração', title: 'Como a IA deve se comportar e colaborar?', help: 'Defina o tom e quando ela pode supor ou deve perguntar.', example: 'Ex.: seja direto; suponha detalhes reversíveis e pergunte antes de decisões importantes.' },
  { id: 'publicoFormato', heading: 'Público e formato', title: 'Para quem é a resposta e em qual formato?', help: 'Defina público, nível de conhecimento e forma de entrega.', example: 'Ex.: gestores não técnicos; texto simples com resumo e cinco tópicos.' },
  { id: 'parada', heading: 'Condições de parada e incertezas', title: 'Quando a IA deve parar e como deve lidar com o que não sabe?', help: 'Evite divagação e informações inventadas.', example: 'Ex.: pare ao cobrir os critérios; declare lacunas e não estime números ausentes.' },
  { id: 'verificacao', heading: 'Verificação antes da entrega', title: 'O que a IA deve revisar antes de responder?', help: 'Liste as verificações finais indispensáveis.', example: 'Ex.: conferir público, formato, fontes, limite de tamanho e todas as restrições.' },
]

const answers = Object.fromEntries(
  expectedQuestions.map(({ id, title }) => [id, `Resposta detalhada para ${title}`]),
)

describe('perguntas do roteiro', () => {
  it('define exatamente as oito perguntas especificadas com IDs únicos', () => {
    expect(QUESTIONS).toEqual(expectedQuestions)
    expect(new Set(QUESTIONS.map(({ id }) => id)).size).toBe(8)
  })

  it('mantém o roteiro e cada pergunta profundamente imutáveis', () => {
    expect(Object.isFrozen(QUESTIONS)).toBe(true)
    expect(QUESTIONS.every((question) => Object.isFrozen(question))).toBe(true)
  })
})

describe('regras de preenchimento', () => {
  it('reconhece texto vazio depois de aparar espaços', () => {
    expect(isBlank('  ')).toBe(true)
  })

  it('considera curta uma resposta aparada com menos de 24 caracteres', () => {
    expect(isShort('curta')).toBe(true)
    expect(isShort('Uma resposta clara e suficientemente detalhada.')).toBe(false)
  })
})

describe('montagem do prompt', () => {
  it('renderiza os oito blocos uma vez na ordem literal do contrato', () => {
    const result = buildPrompt('Criar uma apresentação sobre segurança.', answers)
    const headings = [
      '## Objetivo',
      '## Contexto',
      '## Critérios de sucesso',
      '## Restrições',
      '## Personalidade e estilo de colaboração',
      '## Público e formato',
      '## Condições de parada e incertezas',
      '## Verificação antes da entrega',
    ]
    const lines = result.split('\n')

    expect(result).toContain('## Contexto\nPedido inicial: Criar uma apresentação sobre segurança.')
    expect(result).toContain(answers.contexto)
    for (const heading of headings) {
      expect(lines.filter((line) => line === heading)).toHaveLength(1)
    }
    expect(headings.map((heading) => lines.indexOf(heading))).toEqual(
      [...headings.map((heading) => lines.indexOf(heading))].sort((a, b) => a - b),
    )
  })

  it('recusa uma ideia ou qualquer resposta obrigatória vazia', () => {
    const message = 'Preencha todas as respostas antes de gerar o prompt.'

    expect(() => buildPrompt('  ', answers)).toThrow(message)
    for (const { id } of expectedQuestions) {
      expect(() => buildPrompt('Ideia válida', { ...answers, [id]: '  ' })).toThrow(message)
    }
  })

  it('recusa um conjunto de respostas ausente ou nulo com a mensagem de validação', () => {
    const message = 'Preencha todas as respostas antes de gerar o prompt.'

    expect(() => buildPrompt('Ideia válida')).toThrow(message)
    expect(() => buildPrompt('Ideia válida', null)).toThrow(message)
  })

  it('preserva conteúdo multilinha e acentuado do usuário', () => {
    const multilineIdea = 'Criar síntese sobre inovação.\nCom ênfase em inclusão.'
    const multilineAnswer = 'Primeira linha com ação.\nSegunda linha: avaliação crítica.'
    const result = buildPrompt(multilineIdea, { ...answers, contexto: multilineAnswer })

    expect(result).toContain(multilineIdea)
    expect(result).toContain(`Pedido inicial: ${multilineIdea}\n\n${multilineAnswer}`)
  })

  it('orienta autonomia no início e verificação responsável no fechamento', () => {
    const result = buildPrompt('Ideia válida', answers)

    expect(result).toMatch(/^Use as instruções abaixo para realizar a tarefa\. Concentre-se no resultado e escolha o melhor caminho sem transformar o pedido em microetapas desnecessárias\./)
    expect(result).toContain('revise silenciosamente')
    expect(result).toContain('Não invente informações.')
    expect(result).toContain('pergunte antes de prosseguir')
    expect(result).toMatch(/Pare quando houver evidências suficientes para atender aos critérios de sucesso\.$/)
  })
})
