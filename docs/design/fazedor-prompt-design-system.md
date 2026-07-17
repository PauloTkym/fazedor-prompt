# Sistema visual — Fazedor de Prompt

Referência aprovada: `docs/design/fazedor-prompt-concept.png` (1672 × 941).

## Composição

- Fundo externo: cinza frio quase branco; superfície do aplicativo: branco verdadeiro.
- Cabeçalho simples, marca à esquerda e ação **Histórico** à direita.
- Conteúdo principal em coluna aberta central de até 768 px, sem card envolvente.
- Trilho de progresso fino acima da identificação da pergunta.
- Ordem: progresso, contador, título do bloco, pergunta, ajuda, campo, exemplo, ações e nota de salvamento.
- Desktop: **Voltar** à esquerda e **Continuar** à direita.
- Até 640 px: botões empilhados, ambos com largura total; **Voltar** antes de **Continuar**.

## Tokens

- `--color-page: #f5f7fb`
- `--color-surface: #ffffff`
- `--color-text: #151b2b`
- `--color-muted: #687084`
- `--color-border: #d7dce5`
- `--color-accent: #123fdb`
- `--color-accent-hover: #0d33b8`
- `--color-focus: #123fdb`
- `--color-error: #b42318`
- `--radius-control: 10px`
- `--radius-panel: 14px`
- `--shadow-subtle: 0 8px 28px rgb(21 27 43 / 6%)`
- `--content-width: 768px`
- `--header-width: 1120px`
- Espaços: 4, 8, 12, 16, 24, 32, 48 e 64 px.
- Movimento: 160 ms para cor, borda e opacidade; nenhum movimento estrutural necessário.

## Tipografia

- Família: `Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`.
- Marca: 22 px / 700 no desktop; 17 px / 700 no celular.
- Título do bloco: `clamp(2rem, 5vw, 3rem)`, peso 750, entrelinha 1,08.
- Pergunta: `clamp(1.25rem, 2.4vw, 1.65rem)`, peso 500, entrelinha 1,3.
- Ajuda e exemplo: 16 px no desktop, 14 px no celular, peso 400, entrelinha 1,55.
- Campo e botões: 17 px no desktop, 16 px no celular, peso 400/600.
- Contador: 15 px / 600, azul.

## Componentes

- Cabeçalho aberto com divisor inferior sutil.
- Botão primário azul preenchido; botão secundário branco com borda.
- Textarea branco, borda cinza; foco azul de 2 px sem brilho.
- Barra de progresso com trilho cinza e preenchimento azul.
- Histórico como lista aberta com divisores, sem grade de cards.
- Resultado com prompt editável em uma única superfície funcional.
- Ícones: somente histórico, copiar e excluir quando melhorarem a leitura; traço monoline de 1,75 px, 20 px, `currentColor`.

## Texto permitido na primeira dobra do assistente

- `Fazedor de Prompt`
- `Histórico`
- `Pergunta N de 8`
- título do bloco atual
- pergunta atual
- ajuda atual
- resposta atual
- exemplo atual
- `Voltar`
- `Continuar`
- `Rascunho salvo neste navegador`

Não adicionar subtítulo promocional, badge, métrica, slogan, ilustração, gradiente ou navegação extra.

## Estados

- Início: `Transforme sua ideia em um prompt claro`, campo `Sua ideia`, ação `Começar`.
- Resultado: `Seu prompt está pronto`, prompt editável e ações aprovadas.
- Histórico: `Seus prompts`, lista simples com abrir, copiar e excluir.
- Aviso curto e erros aparecem junto ao campo, sem modal.
- Confirmação destrutiva pode usar `window.confirm` nesta primeira versão.

## Imagens e sobreposições

O aplicativo final não usa imagens rasterizadas, overlays, tintas ou fundos ilustrados. A imagem aprovada é apenas a especificação visual; todos os elementos da interface são nativos de HTML e CSS.

