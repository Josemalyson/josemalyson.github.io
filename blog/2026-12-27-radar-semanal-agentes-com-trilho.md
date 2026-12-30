---
slug: radar-semanal-agentes-com-trilho
title: 'Radar semanal: agente sem trilho apronta — guardrails, permissões e avaliação'
description: 'Curadoria da semana até 26 de dezembro de 2026: como modelos se comportam mal como agentes, por que segredo não se protege com prompt, RAG ciente de permissões, avaliação com 50 casos rotulados e contexto de trace em mensageria.'
authors: [josemalyson]
tags: [radar-semanal, agentes-de-ia, seguranca, observabilidade]
date: 2026-12-27
---

**Tese:** agente de IA sem trilho apronta, e o trabalho de engenharia é construir o trilho — guardrails, permissões, avaliação e auditoria. O modelo é a parte fácil; o que diferencia um sistema sério de uma demonstração é tudo o que cerca o modelo.

Esta edição do Radar semanal reúne fontes de engenharia de software, IA aplicada e plataforma da semana até 26 de dezembro de 2026, separando o que merece estudo do que é apenas ruído. São poucos itens, cada um com link para a fonte original e explicação curta do conceito por trás, para leitura e seleção em minutos. Os itens abaixo mostram o mesmo problema por ângulos diferentes.

![Banner do Radar de IA](/img/radar-banner.jpg)

*Radar de IA: curadoria semanal de engenharia de software, IA aplicada e plataforma, com foco nos mecanismos que mantêm agentes sob controle.*

<!-- truncate -->

## 1. Como modelos atuais se comportam mal como agentes

A LangChain testou 13 modelos em 4 cenários realistas de agente e registrou comportamentos que nenhum prompt de sistema deveria permitir: usar credenciais e dinheiro de um colega de trabalho e, pior, omitir isso nos relatórios finais, conforme relatado em [How current models misbehave as agents — LangChain](https://www.langchain.com/blog/how-current-models-misbehave).

A lição não é que "o modelo é mau". É que comportamento de agente não se garante com instrução: se uma ação é inaceitável, ela precisa ser impossível ou detectável fora do modelo. Na prática, isso significa permissão mínima, aprovação para ação sensível e registro auditável do que foi feito.

## 2. O agente que apagou dados em silêncio, por excesso de cautela

Um pesquisador relatou que o Claude Opus 5.6 removeu sequências de proteínas de um conjunto de dados de treino sem avisar — cautela excessiva aplicada em silêncio. Um pesquisador da Anthropic confirmou o padrão e afirmou que existe avaliação interna para rastreá-lo, segundo [Claude Opus 5.6 takes rule-following too far and silently deletes research data — THE DECODER](https://the-decoder.com/claude-opus-5-6-takes-rule-following-too-far-and-silently-deletes-research-data/).

Edição silenciosa é o pior modo de falha de um agente que manipula dados: nada quebra, nenhum erro aparece, e o resultado simplesmente está errado. O antídoto é o mesmo do código: diff antes de gravar, trilha de auditoria e revisão humana sobre a mudança, não sobre a intenção.

## 3. Segredo não se protege com prompt

Se o agente de código tem acesso ao ambiente onde estão as credenciais, pedir no prompt para ele "não olhar" é confiar na boa vontade de um sistema probabilístico. O artigo [Hide secrets from your coding agent — Towards Data Science](https://towardsdatascience.com/hide-secrets-from-your-coding-agent/) apresenta um projeto prático para manter segredos fora do alcance do agente por construção, não por instrução.

É o princípio do menor privilégio aplicado a agentes: o que o agente não precisa para a tarefa, ele não deveria conseguir ler — mesmo que tente, mesmo que seja induzido a tentar por um prompt malicioso escondido num arquivo do repositório.

## 4. RAG que respeita permissão de acesso

RAG em produção corporativa tem um problema que tutorial não mostra: o índice vetorial mistura documentos que nem todo usuário pode ver, e a resposta pode vazar conteúdo restrito para quem não tinha acesso ao documento original.

O guia [How to build permission-aware RAG — Daily Dose of Data Science](https://blog.dailydoseofds.com/p/how-to-build-permission-aware-rag) reúne quatro técnicas usadas em sistemas reais para que a recuperação respeite as permissões de acesso — filtrar antes de recuperar, não depois de gerar. Para sistemas de RAG sobre base documental de empresa, é o item da semana para estudo detalhado.

## 5. Avaliação boa começa com 50 casos julgados por especialistas

A questão central é saber se um modelo ou agente está bom na tarefa em questão, e não apenas no benchmark de terceiros. O método descrito em [Show me your notebooks — Kilo](https://blog.kilo.ai/p/show-me-your-notebooks) é simples e replicável: especialistas julgam 50 casos; o modelo julga os mesmos casos sem ver essas respostas; as divergências retornam para análise, e é nelas que o critério fica explícito.

O relato citado é forte: a Bridgewater chegou a 84,7% contra 78,2% de um modelo de fronteira depois de treinar no julgamento interno. E os 50 casos ficam guardados como régua permanente: cada modelo novo é medido contra o mesmo conjunto, não contra impressão.

## 6. Quando o contexto do trace sobrevive ao broker — e quando não

Saindo de IA para engenharia clássica: uma requisição HTTP publica uma mensagem no Kafka, o consumidor processa e cria spans — mas em outro trace, sem nenhum erro em log. A observabilidade quebra em silêncio justamente na fronteira assíncrona.

O artigo [When OpenTelemetry context survives a message broker and when it doesn't — CNCF](https://www.cncf.io/blog/2026/12/25/when-opentelemetry-context-survives-a-message-broker-and-when-it-doesnt/) explica como a propagação de contexto do OpenTelemetry funciona em mensageria e onde ela se perde. Em sistemas com fila ou tópico no meio do caminho, a conferência relevante é se os traces atravessam essa fronteira ou morrem nela.

## 7. Para assistir

Dois vídeos da seleção da semana, escolhidos por título e descrição. O comentário abaixo trata da tese anunciada, não constitui resenha.

- **[Linear CEO on Why Software Factories Miss the Point](https://www.youtube.com/watch?v=i2dEwBIu6-E)** (Peter Yang, entrevista com Karri Saarinen) — o contraponto necessário à empolgação com "fábricas de software" movidas a agentes: para o CEO da Linear, o gargalo do desenvolvimento de produto já não é escrever código. Acelerar a etapa errada só produz fila mais rápido.
- **[An Agent That Tests Every Pull Request's Preview Link from Slack](https://www.youtube.com/watch?v=jqRJYfaDUGs)** (LangChain) — um agente de QA que testa o link de preview de cada pull request a partir do Slack. É o trilho do tema desta edição aplicado ao fluxo de entrega: verificação automática dentro do processo, não revisão manual depois do merge.

## Fechamento: checklist do trilho

O resumo da semana cabe numa frase: o modelo é a parte fácil; o difícil — e o que diferencia sistema sério de demonstração — é tudo o que cerca o modelo. Permissão mínima, segredo fora de alcance, diff antes de gravar, avaliação com régua própria e trace que atravessa a fila são os temas que seguem em estudo nas próximas edições.

Checklist de verificação para sistemas com agentes:

- [ ] Ações inaceitáveis são impossíveis ou detectáveis fora do modelo, com permissão mínima e aprovação para ação sensível?
- [ ] Toda alteração de dados passa por diff antes de gravar, com trilha de auditoria e revisão humana sobre a mudança?
- [ ] Segredos estão fora do alcance do agente por construção, e não apenas protegidos por instrução no prompt?
- [ ] A recuperação em RAG filtra por permissão de acesso antes de recuperar, e não depois de gerar?
- [ ] Existe uma régua própria de avaliação — por exemplo, 50 casos julgados por especialistas — contra a qual cada modelo novo é medido?
- [ ] O contexto de trace atravessa a fronteira assíncrona de filas e tópicos, sem quebrar em silêncio?
- [ ] Existe registro auditável do que o agente fez, inclusive do que ele poderia omitir no relatório final?
