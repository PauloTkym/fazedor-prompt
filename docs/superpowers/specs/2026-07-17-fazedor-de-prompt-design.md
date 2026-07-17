# Fazedor de Prompt — Especificação de Design

## Visão geral

Aplicativo web local, em português, que transforma uma ideia inicial em um prompt estruturado para copiar e colar no ChatGPT. O aplicativo não usa API, não exige conta e não envia dados para servidores. Ele conduz a pessoa por uma pergunta de cada vez, garante a cobertura das regras definidas e guarda o histórico no navegador.

## Objetivo do produto

Permitir que uma pessoa sem conhecimento avançado de engenharia de prompt produza um prompt claro, verificável e completo. O produto deve orientar sem microgerenciar o processo, evitar pedidos vagos e terminar com um texto pronto para uso.

## Critérios de sucesso

- O fluxo cobre todos os oito blocos obrigatórios antes de gerar o prompt.
- A pessoa consegue avançar, voltar e editar respostas sem perda de conteúdo.
- O prompt final reflete integralmente a ideia inicial e as respostas fornecidas.
- O resultado pode ser copiado, editado, salvo no histórico e reaberto.
- O aplicativo funciona sem internet após ser carregado.
- O fluxo principal funciona em telas de computador e celular e pode ser concluído por teclado.
- Nenhum dado da sessão sai do navegador.

## Público

Pessoas que usam o ChatGPT e querem melhorar pedidos de trabalho, estudo, criação, análise ou planejamento sem precisar conhecer técnicas de prompting.

## Fluxo principal

1. A tela inicial apresenta uma área para colar ou escrever a ideia e o botão **Começar**.
2. A ideia é preservada como **Contexto inicial** e um rascunho local é criado.
3. O assistente apresenta uma pergunta central por tela, com progresso visível, exemplo curto e ações **Voltar** e **Continuar**.
4. O fluxo coleta oito respostas:
   1. resultado desejado;
   2. critérios de sucesso;
   3. contexto necessário;
   4. restrições inegociáveis;
   5. personalidade e estilo de colaboração;
   6. público e formato da resposta;
   7. condições de parada e tratamento de incertezas;
   8. verificação antes da entrega.
5. Uma resposta vazia não avança. Uma resposta curta recebe uma sugestão de melhoria, mas a pessoa pode confirmar que deseja continuar.
6. Quando os oito campos estiverem confirmados, o aplicativo monta e exibe o prompt final.
7. A pessoa pode copiar, editar, salvar no histórico ou iniciar outro prompt.

## Estrutura do prompt final

O texto gerado usa blocos curtos nesta ordem:

1. **Objetivo**
2. **Contexto**
3. **Critérios de sucesso**
4. **Restrições**
5. **Personalidade e estilo de colaboração**
6. **Público e formato**
7. **Condições de parada e incertezas**
8. **Verificação antes da entrega**

O montador acrescenta instruções para que o ChatGPT:

- escolha o melhor caminho para alcançar o resultado, sem receber microetapas desnecessárias;
- faça suposições razoáveis somente quando autorizado pelas respostas;
- pergunte antes de prosseguir quando faltar uma decisão que altere materialmente o resultado;
- declare limitações e não invente informações;
- pare quando tiver evidências suficientes para atender aos critérios de sucesso;
- revise silenciosamente todas as regras e restrições antes da resposta final.

## Componentes e responsabilidades

### Coleta inicial

Recebe a ideia, valida que há conteúdo e inicia ou restaura uma sessão.

### Roteiro de perguntas

Define a ordem, o texto, os exemplos e os limites de cada pergunta. Controla o passo atual e permite navegação sem perder respostas.

### Validação local

Bloqueia valores vazios e sinaliza respostas excessivamente curtas. O aviso de resposta curta pode ser confirmado e não deve impedir o uso legítimo de respostas concisas.

### Montador de prompt

Combina a ideia inicial, as respostas e as instruções permanentes em um texto determinístico. Qualquer edição remonta o resultado imediatamente.

### Persistência local

Salva automaticamente o rascunho atual e uma lista de prompts concluídos no armazenamento local do navegador. O histórico contém título derivado da ideia, data, respostas e prompt montado.

## Estados da interface

- **Início:** ideia inicial e acesso ao histórico.
- **Pergunta:** progresso, pergunta, explicação, resposta e navegação.
- **Aviso de resposta curta:** orientação para detalhar ou confirmação para continuar.
- **Resultado:** prompt editável, ações de cópia, salvamento e reinício.
- **Histórico:** lista local com abrir, copiar e excluir.
- **Estado vazio:** mensagem simples quando ainda não há histórico.
- **Falha de cópia:** seleção do texto e instrução para cópia manual.

## Direção visual e acessibilidade

A interface segue o modelo de assistente passo a passo aprovado: clara, acolhedora, com bastante espaço, hierarquia tipográfica evidente e uma ação principal por tela. A barra de progresso indica posição e conclusão sem criar uma interface densa.

Todos os controles têm rótulos claros, foco visível, contraste adequado e área de toque confortável. A ordem de tabulação acompanha a leitura. Mensagens de validação são associadas ao campo correspondente. O layout se adapta a computador e celular sem rolagem horizontal.

## Tratamento de erros e dados

- Conteúdo vazio não inicia nem avança.
- Dados de histórico inválidos ou incompatíveis são ignorados e substituídos por uma estrutura segura, sem quebrar o aplicativo.
- Falhas da área de transferência acionam o modo de cópia manual.
- Excluir um item ou limpar o histórico exige confirmação.
- O aplicativo não depende de rede, autenticação, cookies externos ou serviços de terceiros.

## Verificação

Testes automatizados devem validar:

- montagem e ordem dos oito blocos;
- preservação de caracteres, quebras de linha e respostas do usuário;
- bloqueio de respostas vazias e confirmação de respostas curtas;
- navegação para frente e para trás;
- salvamento, recuperação e descarte seguro de histórico inválido;
- atualização do prompt após edição.

A verificação no navegador deve cobrir:

- fluxo completo desde a ideia até a cópia;
- reabertura e exclusão de itens no histórico;
- navegação por teclado e foco visível;
- telas de computador e celular;
- ausência de rolagem horizontal e conteúdo cortado;
- funcionamento com a rede indisponível.

## Fora de escopo

- Integração direta com a API da OpenAI ou com o aplicativo ChatGPT.
- Login, sincronização entre dispositivos ou banco de dados remoto.
- Colaboração entre múltiplas pessoas.
- Geração de perguntas por inteligência artificial.
- Importação ou exportação de arquivos nesta primeira versão.

