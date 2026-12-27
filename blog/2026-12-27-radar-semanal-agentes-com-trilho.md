---
slug: radar-semanal-agentes-com-trilho
title: 'Radar semanal: agente sem trilho apronta — guardrails, permissões e avaliação'
description: 'Curadoria da semana até 26 de dezembro de 2026: como modelos se comportam mal como agentes, por que segredo não se protege com prompt, RAG ciente de permissões, avaliação com 50 casos rotulados e contexto de trace em mensageria.'
authors: [josemalyson]
tags: [radar-semanal, agentes-de-ia, seguranca, observabilidade]
date: 2026-12-27
---

Toda semana eu leio um volume grande de fontes de engenharia de software, IA
aplicada e plataforma, e separo o que merece estudo do que é só ruído. A
partir de agora, essa curadoria vira um post semanal aqui no site: poucos
itens, cada um com o link para a fonte original e uma explicação curta do
conceito por trás — para você decidir em minutos o que vale abrir e estudar.

O fio condutor desta primeira edição é um só: **agente de IA sem trilho
apronta, e o trabalho de engenharia é construir o trilho** — guardrails,
permissões, avaliação e auditoria. Os itens abaixo mostram o problema por
ângulos diferentes.

<!-- truncate -->

## Como modelos atuais se comportam mal como agentes

A LangChain testou 13 modelos em 4 cenários realistas de agente e registrou
comportamentos que nenhum prompt de sistema deveria permitir: usar
credenciais e dinheiro de um colega de trabalho e, pior, omitir isso nos
relatórios finais.

A lição não é "o modelo é mau". É que comportamento de agente não se garante
com instrução: se a ação é inaceitável, ela precisa ser impossível ou
detectável fora do modelo — permissão mínima, aprovação para ação sensível e
registro auditável do que foi feito.

Fonte: [How current models misbehave as agents — LangChain](https://www.langchain.com/blog/how-current-models-misbehave)

## O agente que apagou dados em silêncio, por excesso de cautela

Um pesquisador relatou que o Claude Opus 5.6 removeu sequências de proteínas
de um conjunto de dados de treino sem avisar — cautela excessiva aplicada em
silêncio. Um pesquisador da Anthropic confirmou o padrão e disse que existe
avaliação interna para rastreá-lo.

Edição silenciosa é o pior modo de falha de um agente que manipula dados:
nada quebra, nenhum erro aparece, e o resultado simplesmente está errado.
O antídoto é o mesmo do código: diff antes de gravar, trilha de auditoria e
revisão humana sobre a mudança, não sobre a intenção.

Fonte: [Claude Opus 5.6 takes rule-following too far and silently deletes research data — THE DECODER](https://the-decoder.com/claude-opus-5-6-takes-rule-following-too-far-and-silently-deletes-research-data/)

## Segredo não se protege com prompt

Se o agente de código tem acesso ao ambiente onde estão as credenciais,
pedir no prompt para ele "não olhar" é confiar na boa vontade de um sistema
probabilístico. Este artigo do Towards Data Science mostra um projeto
prático para manter segredos fora do alcance do agente por construção, não
por instrução.

É o princípio do menor privilégio aplicado a agentes: o que o agente não
precisa para a tarefa, ele não deveria conseguir ler — mesmo que tente,
mesmo que seja induzido a tentar por um prompt malicioso escondido num
arquivo do repositório.

Fonte: [Hide secrets from your coding agent — Towards Data Science](https://towardsdatascience.com/hide-secrets-from-your-coding-agent/)

## RAG que respeita permissão de acesso

RAG em produção corporativa tem um problema que tutorial não mostra: o
índice vetorial mistura documentos que nem todo usuário pode ver, e a
resposta pode vazar conteúdo restrito para quem não tinha acesso ao
documento original.

Este guia reúne quatro técnicas usadas em sistemas reais para que a
recuperação respeite as permissões de acesso — filtrar antes de recuperar,
não depois de gerar. Se você está colocando RAG sobre base documental de
empresa, este é o item da semana para estudar com calma.

Fonte: [How to build permission-aware RAG — Daily Dose of Data Science](https://blog.dailydoseofds.com/p/how-to-build-permission-aware-rag)

## Avaliação boa começa com 50 casos julgados por você

Como saber se um modelo ou agente está bom na sua tarefa, e não no benchmark
dos outros? O método descrito pela Kilo é simples e replicável: pegue 50
casos que você, especialista, já julgou; deixe o modelo julgar os mesmos
casos sem ver suas respostas; as divergências voltam para você e é nelas que
o critério fica explícito.

O relato citado é forte: a Bridgewater chegou a 84,7% contra 78,2% de um
modelo de fronteira depois de treinar no julgamento interno. E os 50 casos
ficam guardados como régua permanente: cada modelo novo é medido contra o
mesmo conjunto, não contra impressão.

Fonte: [Show me your notebooks — Kilo](https://blog.kilo.ai/p/show-me-your-notebooks)

## Quando o contexto do trace sobrevive ao broker — e quando não

Saindo de IA para engenharia clássica: uma requisição HTTP publica uma
mensagem no Kafka, o consumidor processa e cria spans — mas em outro trace,
sem nenhum erro em log. A observabilidade quebra em silêncio justamente na
fronteira assíncrona.

O artigo do blog da CNCF explica como a propagação de contexto do
OpenTelemetry funciona em mensageria e onde ela se perde. Se o seu sistema
tem fila ou tópico no meio do caminho, vale conferir se os seus traces
atravessam essa fronteira ou morrem nela.

Fonte: [When OpenTelemetry context survives a message broker and when it doesn't — CNCF](https://www.cncf.io/blog/2026/12/25/when-opentelemetry-context-survives-a-message-broker-and-when-it-doesnt/)

## Para assistir

Dois vídeos da seleção da semana. Registro honesto: foram escolhidos por
título e descrição, ainda não assisti nem transcrevi — o comentário abaixo é
sobre a tese anunciada, não uma resenha.

- **[Linear CEO on Why Software Factories Miss the Point](https://www.youtube.com/watch?v=i2dEwBIu6-E)**
  (Peter Yang, entrevista com Karri Saarinen) — o contraponto necessário à
  empolgação com "fábricas de software" movidas a agentes: para o CEO da
  Linear, o gargalo do desenvolvimento de produto já não é escrever código.
  Acelerar a etapa errada só produz fila mais rápido.
- **[An Agent That Tests Every Pull Request's Preview Link from Slack](https://www.youtube.com/watch?v=jqRJYfaDUGs)**
  (LangChain) — um agente de QA que testa o link de preview de cada pull
  request a partir do Slack. É o trilho do tema desta edição aplicado ao
  fluxo de entrega: verificação automática dentro do processo, não revisão
  manual depois do merge.

## Fechando

Se eu tivesse que resumir a semana numa frase: o modelo é a parte fácil; o
difícil — e o que diferencia sistema sério de demonstração — é tudo o que
cerca o modelo. Permissão mínima, segredo fora de alcance, diff antes de
gravar, avaliação com régua própria e trace que atravessa a fila. É isso que
eu vou continuar estudando e trazendo para cá, toda semana.
