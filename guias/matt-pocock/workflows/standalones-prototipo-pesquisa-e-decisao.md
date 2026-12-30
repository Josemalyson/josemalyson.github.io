---
title: "Standalones: protótipo, pesquisa e decisão"
sidebar_label: "Standalones: protótipo, pesquisa e decisão"
description: "3 · Workflows · W8 · verificado Standalones: protótipo, pesquisa e decisão Quando: uma pergunta específica precisa de resposta antes da dec…"
hide_title: true
published: "2026-11-14"
reading_minutes: 2
pagination_prev: "workflows/bug-dificil"
pagination_next: "workflows/a-resposta-esta-com-outra-pessoa"
---

*3 · Workflows · W8 · verificado*

# Standalones: protótipo, pesquisa e decisão

Quando: uma pergunta específica precisa de resposta antes da decisão. Não fazem parte de cadeia.

### O que fazer

**Cadeia:** [`/prototype`](/guias/matt-pocock/skills/shaping#prototype) → [`/research`](/guias/matt-pocock/skills/shaping#research) → [`/grill-with-docs`](/guias/matt-pocock/skills/the-main-flow#grill-with-docs) → [`/wayfinder`](/guias/matt-pocock/skills/shaping#wayfinder)

### Resultado esperado e observações

**Sai com:** o protótipo fica em branch `prototype/<nome>`, fora do main, com ponteiro na issue. Não é apagado, como eu tinha escrito antes. A pesquisa vira um Markdown com citações, gerado em background.

### Comando — playbook AI-First

Pesquisa e decisão fora do código, no playbook, começam no brief (e, se fizer sentido, no PRD) antes de qualquer implementação:

```text
/bmad-product-brief
/bmad-prd
```

[Passo 11](/playbook/ai-first/tutoriais/passo-11/) · [guia BMAD](/guias/bmad/passo-11/).

### Checklist

- [ ] Pergunta específica respondida antes da decisão, fora de cadeia.
- [ ] Protótipo em branch `prototype/<nome>` com ponteiro na issue; pesquisa em Markdown com citações.

[← Bug difícil](/guias/matt-pocock/workflows/bug-dificil/)

[A resposta está com outra pessoa →](/guias/matt-pocock/workflows/a-resposta-esta-com-outra-pessoa/)
