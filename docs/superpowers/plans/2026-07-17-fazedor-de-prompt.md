# Fazedor de Prompt Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir um aplicativo web local, em português, que conduz a pessoa por oito perguntas e gera um prompt estruturado pronto para copiar e colar no ChatGPT.

**Architecture:** React + Vite com estado local no componente principal, regras puras de domínio isoladas em `src/domain`, persistência encapsulada em `src/storage` e componentes de interface focados por estado da jornada. O prompt é montado de forma determinística e todos os dados permanecem no navegador.

**Tech Stack:** React 19, Vite 7, Vitest, Testing Library, CSS nativo, Local Storage e Service Worker nativo.

## Global Constraints

- Toda a interface e todo o prompt gerado devem estar em português.
- Não usar API, autenticação, banco remoto, analytics ou qualquer envio de dados.
- O fluxo deve conter exatamente oito respostas obrigatórias antes da geração.
- Respostas vazias devem ser bloqueadas; respostas curtas devem permitir confirmação.
- O histórico deve permanecer somente no navegador.
- O aplicativo deve funcionar em computador e celular, por mouse, toque e teclado.
- O aplicativo deve continuar disponível sem internet após o primeiro carregamento.
- A interface deve seguir o assistente passo a passo aprovado, com uma ação principal por tela.

---

## File Structure

```text
index.html                         ponto de entrada HTML
package.json                       scripts e dependências
vite.config.js                     configuração Vite e Vitest
public/sw.js                       cache offline do aplicativo
src/main.jsx                       inicialização React e service worker
src/App.jsx                        composição dos estados da jornada
src/styles.css                     tokens, layout, responsividade e acessibilidade
src/domain/questions.js            roteiro imutável das oito perguntas
src/domain/prompt.js               validação e montagem determinística do prompt
src/domain/prompt.test.js          testes das regras de prompt
src/storage/history.js             leitura e gravação segura no Local Storage
src/storage/history.test.js        testes de persistência e dados inválidos
src/components/StartScreen.jsx     coleta da ideia inicial e acesso ao histórico
src/components/WizardScreen.jsx    pergunta, progresso, aviso curto e navegação
src/components/ResultScreen.jsx    edição, cópia e salvamento do prompt
src/components/HistoryScreen.jsx   listagem, abertura e exclusão do histórico
src/App.test.jsx                   testes do fluxo completo da interface
```

---

### Task 1: Fundação e motor determinístico do prompt

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `vite.config.js`
- Create: `src/domain/questions.js`
- Create: `src/domain/prompt.js`
- Test: `src/domain/prompt.test.js`

**Interfaces:**
- Produces: `QUESTIONS: readonly Question[]`
- Produces: `isBlank(value: string): boolean`
- Produces: `isShort(value: string): boolean`
- Produces: `buildPrompt(initialIdea: string, answers: Record<string, string>): string`

- [ ] **Step 1: Criar a configuração mínima do projeto**

Criar `package.json`:

```json
{
  "name": "fazedor-de-prompt",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@vitejs/plugin-react": "latest",
    "vite": "latest",
    "react": "latest",
    "react-dom": "latest"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "latest",
    "@testing-library/react": "latest",
    "@testing-library/user-event": "latest",
    "jsdom": "latest",
    "vitest": "latest"
  }
}
```

Criar `vite.config.js`:

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: { environment: 'jsdom', setupFiles: './src/test-setup.js' },
})
```

Criar `index.html` com `lang="pt-BR"`, título `Fazedor de Prompt`, uma `meta viewport`, `meta theme-color` e `<div id="root"></div>` carregando `/src/main.jsx`.

- [ ] **Step 2: Escrever os testes falhos do domínio**

Criar `src/domain/prompt.test.js`:

```js
import { describe, expect, it } from 'vitest'
import { buildPrompt, isBlank, isShort } from './prompt'
import { QUESTIONS } from './questions'

const answers = Object.fromEntries(
  QUESTIONS.map(({ id, title }) => [id, `Resposta detalhada para ${title}`]),
)

describe('regras do prompt', () => {
  it('define oito perguntas únicas', () => {
    expect(QUESTIONS).toHaveLength(8)
    expect(new Set(QUESTIONS.map(({ id }) => id)).size).toBe(8)
  })

  it('reconhece respostas vazias e curtas', () => {
    expect(isBlank('  ')).toBe(true)
    expect(isShort('curta')).toBe(true)
    expect(isShort('Uma resposta clara e suficientemente detalhada.')).toBe(false)
  })

  it('monta os oito blocos na ordem correta e preserva a ideia', () => {
    const result = buildPrompt('Criar uma apresentação sobre segurança.', answers)
    const headings = QUESTIONS.map(({ heading }) => `## ${heading}`)
    expect(result).toContain('Criar uma apresentação sobre segurança.')
    expect(headings.every((heading) => result.includes(heading))).toBe(true)
    expect(headings.map((heading) => result.indexOf(heading))).toEqual(
      [...headings.map((heading) => result.indexOf(heading))].sort((a, b) => a - b),
    )
  })

  it('recusa montagem quando falta uma resposta', () => {
    expect(() => buildPrompt('Ideia válida', { ...answers, verificacao: '' }))
      .toThrow('Preencha todas as respostas antes de gerar o prompt.')
  })
})
```

- [ ] **Step 3: Executar o teste e confirmar a falha**

Run: `pnpm install` e depois `pnpm test -- src/domain/prompt.test.js`

Expected: FAIL porque `prompt.js` e `questions.js` ainda não existem.

- [ ] **Step 4: Implementar o roteiro e o montador mínimos**

Criar `src/domain/questions.js`:

```js
export const QUESTIONS = Object.freeze([
  { id: 'objetivo', heading: 'Objetivo', title: 'Qual resultado você quer alcançar?', help: 'Descreva o destino ou a transformação desejada.', example: 'Ex.: criar uma apresentação que ajude gestores a aprovar o projeto.' },
  { id: 'criterios', heading: 'Critérios de sucesso', title: 'Como saberemos que a resposta ficou boa?', help: 'Use sinais verificáveis de qualidade.', example: 'Ex.: caber em 10 minutos e terminar com três decisões claras.' },
  { id: 'contexto', heading: 'Contexto', title: 'Que informações de fundo a IA precisa conhecer?', help: 'Inclua somente o que influencia o resultado.', example: 'Ex.: o projeto está na fase piloto e ainda não possui dados anuais.' },
  { id: 'restricoes', heading: 'Restrições', title: 'Quais limites são inegociáveis?', help: 'Informe prazos, proibições, fontes ou limites de escopo.', example: 'Ex.: não ultrapassar 800 palavras nem usar dados sem fonte.' },
  { id: 'colaboracao', heading: 'Personalidade e estilo de colaboração', title: 'Como a IA deve se comportar e colaborar?', help: 'Defina o tom e quando ela pode supor ou deve perguntar.', example: 'Ex.: seja direto; suponha detalhes reversíveis e pergunte antes de decisões importantes.' },
  { id: 'publicoFormato', heading: 'Público e formato', title: 'Para quem é a resposta e em qual formato?', help: 'Defina público, nível de conhecimento e forma de entrega.', example: 'Ex.: gestores não técnicos; texto simples com resumo e cinco tópicos.' },
  { id: 'parada', heading: 'Condições de parada e incertezas', title: 'Quando a IA deve parar e como deve lidar com o que não sabe?', help: 'Evite divagação e informações inventadas.', example: 'Ex.: pare ao cobrir os critérios; declare lacunas e não estime números ausentes.' },
  { id: 'verificacao', heading: 'Verificação antes da entrega', title: 'O que a IA deve revisar antes de responder?', help: 'Liste as verificações finais indispensáveis.', example: 'Ex.: conferir público, formato, fontes, limite de tamanho e todas as restrições.' },
])
```

Criar `src/domain/prompt.js`:

```js
import { QUESTIONS } from './questions'

export const isBlank = (value = '') => value.trim().length === 0
export const isShort = (value = '') => value.trim().length < 24

export function buildPrompt(initialIdea, answers) {
  if (isBlank(initialIdea) || QUESTIONS.some(({ id }) => isBlank(answers[id]))) {
    throw new Error('Preencha todas as respostas antes de gerar o prompt.')
  }

  const blocks = QUESTIONS.map(
    ({ id, heading }) => `## ${heading}\n${answers[id].trim()}`,
  ).join('\n\n')

  return `Use as instruções abaixo para realizar a tarefa. Concentre-se no resultado e escolha o melhor caminho sem transformar o pedido em microetapas desnecessárias.\n\n## Contexto inicial\n${initialIdea.trim()}\n\n${blocks}\n\nAntes de entregar, revise silenciosamente se todos os critérios e restrições foram atendidos. Não invente informações. Se faltar uma decisão que altere materialmente o resultado, pergunte antes de prosseguir. Pare quando houver evidências suficientes para atender aos critérios de sucesso.`
}
```

- [ ] **Step 5: Executar testes e build**

Run: `pnpm test -- src/domain/prompt.test.js`

Expected: 4 testes PASS.

Run: `pnpm build`

Expected: build concluído sem erros.

- [ ] **Step 6: Commit**

```bash
git add package.json pnpm-lock.yaml index.html vite.config.js src/domain
git commit -m "feat: adiciona motor do gerador de prompts"
```

---

### Task 2: Histórico e rascunho locais resilientes

**Files:**
- Create: `src/storage/history.js`
- Test: `src/storage/history.test.js`

**Interfaces:**
- Produces: `loadHistory(storage?: Storage): PromptRecord[]`
- Produces: `savePrompt(record: PromptRecord, storage?: Storage): PromptRecord[]`
- Produces: `deletePrompt(id: string, storage?: Storage): PromptRecord[]`
- Produces: `clearHistory(storage?: Storage): void`
- Produces: `loadDraft(storage?: Storage): Draft | null`
- Produces: `saveDraft(draft: Draft, storage?: Storage): void`
- Produces: `clearDraft(storage?: Storage): void`

- [ ] **Step 1: Escrever testes falhos para histórico e rascunho**

Criar `src/storage/history.test.js` com este armazenamento isolado:

```js
class MapStorage {
  constructor() { this.data = new Map() }
  getItem(key) { return this.data.has(key) ? this.data.get(key) : null }
  setItem(key, value) { this.data.set(key, String(value)) }
  removeItem(key) { this.data.delete(key) }
}
```

Cobrir estes casos com valores exatos:

```js
it('salva o item mais recente no início e evita duplicação por id')
it('remove somente o item solicitado')
it('retorna lista vazia quando o JSON é inválido')
it('salva e restaura o rascunho atual')
it('limpa histórico e rascunho separadamente')
```

O registro usado nos testes deve ter `{ id: 'prompt-1', title: 'Apresentação', createdAt: '2026-07-17T12:00:00.000Z', initialIdea: 'Criar apresentação', answers: {}, prompt: 'Texto final' }`.

- [ ] **Step 2: Executar e confirmar a falha**

Run: `pnpm test -- src/storage/history.test.js`

Expected: FAIL porque `history.js` não existe.

- [ ] **Step 3: Implementar armazenamento seguro**

Criar `src/storage/history.js` com chaves versionadas `fazedor-prompt:history:v1` e `fazedor-prompt:draft:v1`. A leitura deve envolver `JSON.parse` em `try/catch`, aceitar histórico somente quando o valor for um array e retornar `[]` em qualquer formato inválido. `savePrompt` deve remover outro item com o mesmo `id`, inserir o registro no início e limitar a lista aos 50 itens mais recentes. `loadDraft` deve retornar `null` se o objeto não tiver `initialIdea`, `answers` e `step` válidos.

- [ ] **Step 4: Executar os testes**

Run: `pnpm test -- src/storage/history.test.js`

Expected: todos os 5 testes PASS.

- [ ] **Step 5: Commit**

```bash
git add src/storage
git commit -m "feat: adiciona histórico local resiliente"
```

---

### Task 3: Jornada completa, resultado, cópia e histórico

**Files:**
- Create: `src/test-setup.js`
- Create: `src/main.jsx`
- Create: `src/App.jsx`
- Create: `src/components/StartScreen.jsx`
- Create: `src/components/WizardScreen.jsx`
- Create: `src/components/ResultScreen.jsx`
- Create: `src/components/HistoryScreen.jsx`
- Test: `src/App.test.jsx`

**Interfaces:**
- Consumes: `QUESTIONS`, `isBlank`, `isShort`, `buildPrompt`
- Consumes: todas as funções públicas de `src/storage/history.js`
- Produces: fluxo React completo com estados `start`, `wizard`, `result` e `history`

- [ ] **Step 1: Configurar os matchers de interface**

Criar `src/test-setup.js`:

```js
import '@testing-library/jest-dom/vitest'
```

- [ ] **Step 2: Escrever o teste falho do caminho principal**

Em `src/App.test.jsx`, renderizar `<App storage={new MapStorage()} />`, preencher a ideia, avançar pelas oito perguntas com respostas suficientemente longas e verificar:

```js
expect(screen.getByRole('heading', { name: 'Seu prompt está pronto' })).toBeVisible()
expect(screen.getByLabelText('Prompt final')).toHaveValue(expect.stringContaining('## Objetivo'))
expect(screen.getByLabelText('Prompt final')).toHaveValue(expect.stringContaining('## Verificação antes da entrega'))
```

Adicionar testes separados para: bloquear ideia vazia; exibir o aviso para resposta curta e avançar após **Continuar mesmo assim**; voltar sem perder resposta; reabrir item salvo no histórico; excluir item com confirmação.

- [ ] **Step 3: Executar e confirmar a falha**

Run: `pnpm test -- src/App.test.jsx`

Expected: FAIL porque os componentes ainda não existem.

- [ ] **Step 4: Implementar os quatro estados da jornada**

`src/App.jsx` deve possuir somente a orquestração: `view`, `initialIdea`, `answers`, `step`, `prompt`, `history`, `shortWarning` e `copyState`. As transições devem ser funções nomeadas `startWizard`, `submitAnswer`, `goBack`, `finishWizard`, `saveCurrentPrompt`, `openRecord`, `removeRecord` e `resetJourney`.

Responsabilidades dos componentes:

- `StartScreen`: título, explicação curta, textarea **Sua ideia**, botão **Começar** e acesso ao histórico quando houver itens.
- `WizardScreen`: `QUESTIONS[step]`, indicador `Pergunta N de 8`, progresso acessível, textarea, exemplo, erros e ações de navegação.
- `ResultScreen`: textarea **Prompt final**, botão **Copiar prompt**, botão **Salvar no histórico**, botão **Editar respostas** e botão **Criar outro prompt**.
- `HistoryScreen`: lista semântica com título/data, ações **Abrir**, **Copiar** e **Excluir**, além de **Limpar histórico** com confirmação.

O componente `App` deve salvar o rascunho após alterações usando `saveDraft`. A cópia deve tentar `navigator.clipboard.writeText`; em falha, selecionar a textarea do prompt, exibir `Não foi possível copiar automaticamente. Use Ctrl+C.` e manter o conteúdo disponível.

- [ ] **Step 5: Criar a inicialização React**

Criar `src/main.jsx`:

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <StrictMode><App /></StrictMode>,
)

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js'))
}
```

- [ ] **Step 6: Executar testes da interface e corrigir somente falhas reais**

Run: `pnpm test -- src/App.test.jsx`

Expected: todos os testes de jornada PASS e nenhuma mensagem de atualização fora de `act`.

- [ ] **Step 7: Executar a suíte completa**

Run: `pnpm test`

Expected: todos os testes de domínio, persistência e interface PASS.

- [ ] **Step 8: Commit**

```bash
git add src
git commit -m "feat: implementa jornada completa do fazedor de prompt"
```

---

### Task 4: Design fiel, responsividade, offline e verificação final

**Files:**
- Create: `src/styles.css`
- Create: `public/sw.js`
- Modify: `index.html`
- Modify: `src/components/StartScreen.jsx`
- Modify: `src/components/WizardScreen.jsx`
- Modify: `src/components/ResultScreen.jsx`
- Modify: `src/components/HistoryScreen.jsx`

**Interfaces:**
- Consumes: estrutura e textos aprovados no design e nos componentes da Task 3
- Produces: aplicativo responsivo, acessível, visualmente consistente e disponível offline

- [ ] **Step 1: Gerar e aprovar o conceito visual completo**

Usar `build-web-apps:frontend-app-builder` e `imagegen` para gerar uma imagem da tela principal do assistente em desktop, contendo cabeçalho simples, progresso, uma pergunta central, campo de resposta, exemplo e botões Voltar/Continuar. A imagem deve ser clara, arejada, sem hero promocional, sem cards aninhados e com texto legível. Mostrar o conceito e obter aprovação antes de alterar CSS.

- [ ] **Step 2: Extrair e registrar o sistema visual**

Antes do CSS, registrar em comentário no início de `src/styles.css` os valores finais de: fundo, superfície, texto, texto secundário, borda, cor de ação, foco, raio, sombra, largura máxima, escala de espaço, fonte, pesos e tempos de movimento. Manter a cor de fundo e temperatura exatas do conceito aprovado.

- [ ] **Step 3: Implementar os estilos responsivos e estados acessíveis**

Criar estilos para `body`, `button`, `textarea`, `:focus-visible`, `.app-shell`, `.app-header`, `.progress`, `.progress-bar`, `.question-panel`, `.field`, `.hint`, `.error`, `.actions`, `.result-layout`, `.history-list`, `.history-item` e `.toast`. Em até `640px`, empilhar ações, manter alvos de toque com no mínimo `44px`, limitar a largura a `100%` e eliminar qualquer rolagem horizontal. Respeitar `prefers-reduced-motion`.

- [ ] **Step 4: Implementar cache offline**

Criar `public/sw.js` com cache `fazedor-prompt-v1`. No evento `install`, armazenar `/` e `/index.html`. No `fetch`, usar estratégia cache-first para requisições GET do mesmo domínio, preenchendo o cache com respostas válidas. No `activate`, remover caches cujo nome não seja `fazedor-prompt-v1` e executar `clients.claim()`.

- [ ] **Step 5: Verificar testes e build**

Run: `pnpm test`

Expected: suíte completa PASS.

Run: `pnpm build`

Expected: bundle de produção criado em `dist/` sem erros ou avisos de recursos ausentes.

- [ ] **Step 6: Verificar a jornada no navegador**

Executar `pnpm dev -- --host 127.0.0.1`. Usar primeiro o navegador integrado para:

1. criar um prompt com oito respostas;
2. voltar duas etapas e confirmar preservação;
3. confirmar o aviso de resposta curta;
4. editar e copiar o prompt final;
5. salvar, reabrir e excluir pelo histórico;
6. navegar pelo fluxo somente com teclado;
7. repetir a inspeção em largura móvel de 390px;
8. servir `dist/`, carregar uma vez, colocar o navegador offline e recarregar.

Expected: nenhuma exceção no console, nenhum corte ou rolagem horizontal, foco visível, conteúdo preservado e aplicação carregada offline.

- [ ] **Step 7: Comparar conceito e implementação**

Capturar a implementação nas dimensões nativas do conceito e em 390px. Usar `view_image` no conceito aprovado e na captura final. Produzir um ledger com pelo menos: texto visível, hierarquia, paleta, tipografia, espaçamento, modelo de contêiner, ícones, responsividade e fluxo interativo. Corrigir todas as diferenças não intencionais antes de continuar.

- [ ] **Step 8: Commit final**

```bash
git add index.html public src
git commit -m "feat: finaliza design responsivo e suporte offline"
```

---

## Final Verification Checklist

- [ ] `pnpm test` encerra com código 0.
- [ ] `pnpm build` encerra com código 0.
- [ ] Os oito títulos aparecem uma única vez e na ordem aprovada.
- [ ] Nenhuma resposta é perdida ao voltar ou reabrir histórico.
- [ ] Nenhum dado é enviado pela rede durante a jornada.
- [ ] A cópia automática e o fallback manual funcionam.
- [ ] Desktop, 390px e navegação por teclado estão verificados.
- [ ] O recarregamento offline funciona a partir do build de produção.
- [ ] Conceito e captura final foram inspecionados com `view_image`.
- [ ] Não restam diferenças visuais materiais nem desvios intencionais não documentados.
