---
title: "Qual é o próximo passo?"
sidebar_label: "Introdução"
description: "Guia de bolso · Matt Pocock Qual é o próximo passo? Material de estudo, a partir do repositório mattpocock/skills (https://github.com/mattp…"
hide_title: true
published: "2026-11-14"
reading_minutes: 3
pagination_prev: null
pagination_next: "escolha-a-rota"
slug: "/"
---

*Guia de bolso · Matt Pocock*

# Qual é o próximo passo?

![Banner das trilhas de estudo](/img/trilhas-banner.jpg)

*Legenda: o guia responde, a partir das fontes originais, qual skill ou workflow vem a seguir em cada situação de trabalho com agentes.*

Material de estudo, a partir do repositório [mattpocock/skills](https://github.com/mattpocock/skills) e das páginas em [aihero.dev/skills](https://www.aihero.dev/skills). Não se trata de projeto próprio nem de oferta de serviço: cada afirmação aponta para a fonte correspondente.

## 1. Escopo e revisão

// 27 skills promovidas + 8 em progresso · revisado contra commits até 12/11/2026 (5863806)

Cada skill tem a fonte aberta ao lado. Cada workflow aparece com um selo:

- **verificado** — todos os passos vêm de fontes lidas;
- **parcial** — um passo é inferido;
- **dedução** — o caminho não consta nas fontes.

## 2. Instalar

```text
npx skills@latest add mattpocock/skills
```

A recomendação é instalar o conjunto inteiro, não skills avulsas: algumas dependem de outras (ver Regras). Depois, `/setup-matt-pocock-skills` roda uma vez por repositório. Quem já executou o setup antes da v1.3.2 (29/10/2026) deve executá-lo de novo: os templates do tracker em `docs/agents/` mudaram (fonte: [CHANGELOG 1.3.2](https://github.com/mattpocock/skills/blob/main/CHANGELOG.md)).

No Codex, a instalação é `codex plugin marketplace add mattpocock/skills`, depois `codex plugin add mattpocock-skills@mattpocock`. O Copilot também tem plugin. Fonte secundária: SSD Nodes, 15/10/2026; a confirmação fica no README.

## 3. Guias relacionados

O menu Guias de bolso também tem o [guia BMAD](/guias/bmad/). Os comandos do [playbook AI-First](/playbook/ai-first/) aparecem no passo correspondente de cada fluxo.

## Checklist final

- [ ] Conjunto inteiro instalado, não skills avulsas
- [ ] `/setup-matt-pocock-skills` executado uma vez por repositório (e repetido após a v1.3.2)
- [ ] Selos verificado, parcial e dedução distinguidos em cada workflow
- [ ] Próximo passo: [1 · Escolha a rota →](/guias/matt-pocock/escolha-a-rota/)
