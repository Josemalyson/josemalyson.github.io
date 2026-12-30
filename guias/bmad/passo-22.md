---
title: "22 · Code review independente"
sidebar_label: "22 · Code review independente"
description: "5. Verificação Objetivo Segunda revisão agentica, em chat novo, de preferência com outro modelo. Entrada Chat novo. Comando exato text /bma…"
hide_title: true
published: "2026-11-14"
reading_minutes: 2
pagination_prev: "passo-21"
pagination_next: "passo-23"
---

*5. Verificação*

Segunda revisão agentica, em chat novo, de preferência com outro modelo.

### O que fazer

Chat novo.

### Comando

```text
/bmad-code-review Review the current branch against _bmad-output/implementation-artifacts/spec-1-1-<slug>.md
```

### Resultado esperado [APROXIMADO]

```text
Achados com severidade (low/medium/high), roteados para patch, defer ou decision needed. Você decide se aplica os patches.
```

### Gate / próximo passo

**Artefatos:** Patches aplicados (se aprovados); itens adiados em _bmad-output/implementation-artifacts/deferred-work.md

**Checkpoint:** Nenhum achado high aberto.

### Doc oficial

[Review a Change](https://github.com/bmad-code-org/BMAD-METHOD/blob/V6.12/docs/build/review-a-change.md)

### Checklist

- [ ] Achados com severidade roteados para patch, defer ou decision needed.
- [ ] Nenhum achado high aberto.

Versão completa no playbook: [passo 22](/playbook/ai-first/tutoriais/passo-22/).

[← 21 · Verificação local](/guias/bmad/passo-21/)

[23 · Walkthrough para o review humano →](/guias/bmad/passo-23/)
