---
title: "Sessão pesada ou troca de contexto"
sidebar_label: "Sessão pesada ou troca de contexto"
description: "3 · Workflows · W10 · higiene · verificado Sessão pesada ou troca de contexto Quando: a conversa está cheia, ou o trabalho precisa trocar d…"
hide_title: true
published: "2026-11-14"
reading_minutes: 2
pagination_prev: "workflows/a-resposta-esta-com-outra-pessoa"
pagination_next: "workflows/aprender-um-tema"
---

*3 · Workflows · W10 · higiene · verificado*

# Sessão pesada ou troca de contexto

Quando: a conversa está cheia, ou o trabalho precisa trocar de sessão, pasta ou pessoa.

### O que fazer

**Cadeia:** [`/handoff`](/guias/matt-pocock/skills/productivity#handoff)

### Resultado esperado e observações

**Regra:** não limpe nem compacte entre to-spec e to-tickets. Rode os dois na mesma janela. Faixa boa de contexto: cerca de 150k tokens. **Fonte:** ask-matt (fronteira de fase) e notas v1.2.

### Comando — playbook AI-First

Estado durável fica fora da janela de contexto (story status, plano, decisões, testes, deferred-work). No BMAD isso vive em `_bmad-output/`. O contexto do repositório vai no `AGENTS.md`:

```text
/bmad-project-context set up AGENTS.md
```

[Passo 07](/playbook/ai-first/tutoriais/passo-07/) · [Ledger](/playbook/ai-first/fundamentos/ledger/).

### Checklist

- [ ] Cadeia seguida: `/handoff`.
- [ ] Sem limpar nem compactar entre to-spec e to-tickets; os dois na mesma janela.

[← A resposta está com outra pessoa](/guias/matt-pocock/workflows/a-resposta-esta-com-outra-pessoa/)

[Aprender um tema →](/guias/matt-pocock/workflows/aprender-um-tema/)
