---
title: "05 · Branch da story"
sidebar_label: "05 · Branch da story"
description: "Setup Objetivo Criar o branch com o Story ID antes de qualquer artefato. Entrada Raiz do repositório. Comando exato text git switch -c feat…"
hide_title: true
published: "2026-11-14"
reading_minutes: 2
pagination_prev: "passo-04"
pagination_next: "passo-06"
---

*Setup*

Criar o branch com o Story ID antes de qualquer artefato.

### O que fazer

Raiz do repositório.

### Comando

```text
git switch -c feat/S-001-consulta-saldo
```

### Resultado esperado [REAL]

```text
Switched to a new branch 'feat/S-001-consulta-saldo'
```

### Gate / próximo passo

**Artefatos:** Branch local.

**Checkpoint:** O nome carrega o Story ID (página 05). bmad-build confere se o branch combina com a tarefa.

### Doc oficial

[Build a Change](https://github.com/bmad-code-org/BMAD-METHOD/blob/V6.12/docs/build/build-a-change.md)

### Checklist

- [ ] Branch `feat/S-001-consulta-saldo` criado, com o Story ID no nome.

Versão completa no playbook: [passo 05](/playbook/ai-first/tutoriais/passo-05/).

[← 04 · Commit da instalação](/guias/bmad/passo-04/)

[06 · Pedir orientação ao BMAD →](/guias/bmad/passo-06/)
