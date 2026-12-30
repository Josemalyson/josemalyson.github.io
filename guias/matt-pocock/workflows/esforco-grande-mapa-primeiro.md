---
title: "Esforço grande, mapa primeiro"
sidebar_label: "Esforço grande, mapa primeiro"
description: "3 · Workflows · W3 · verificado Esforço grande, mapa primeiro Quando: greenfield ou migração, com rota incerta e mais de uma sessão. Cadeia…"
hide_title: true
published: "2026-11-14"
reading_minutes: 2
pagination_prev: "workflows/mudanca-pequena-sem-spec"
pagination_next: "workflows/build-paralelo-de-uma-spec-inteira"
---

*3 · Workflows · W3 · verificado*

# Esforço grande, mapa primeiro

Quando: greenfield ou migração, com rota incerta e mais de uma sessão.

### O que fazer

**Cadeia:** [`/wayfinder`](/guias/matt-pocock/skills/shaping#wayfinder) → [`/to-spec #mapa`](/guias/matt-pocock/skills/the-main-flow#to-spec) → [`/to-tickets`](/guias/matt-pocock/skills/the-main-flow#to-tickets) → [`/implement`](/guias/matt-pocock/skills/the-main-flow#implement) → [`/code-review`](/guias/matt-pocock/skills/the-main-flow#code-review) → [`/retro`](/guias/matt-pocock/skills/the-main-flow#retro)

### Resultado esperado e observações

**Sai com:** mapa de decision tickets com label `wayfinder:<tipo>`. Passe o número do mapa para o to-spec, não as decisões uma a uma. **Fonte:** página do wayfinder, to-spec e nota v1.1.

### Comando — playbook AI-First

Quando o trabalho não cabe numa sessão, o playbook mapeia primeiro (PRD, spine, readiness) e só então implementa:

```text
/bmad-prd
/bmad-architecture
/bmad-create-epics-and-stories
/bmad-sprint-planning
```

Veja [passos 12-17](/playbook/ai-first/tutoriais/passo-12/) e o [guia BMAD](/guias/bmad/passo-12/).

### Checklist

- [ ] Cadeia seguida do `/wayfinder` ao `/retro`, passando o número do mapa ao to-spec.
- [ ] Mapa de decision tickets com label `wayfinder:<tipo>` gerado.

[← Mudança pequena, sem spec](/guias/matt-pocock/workflows/mudanca-pequena-sem-spec/)

[Build paralelo de uma spec inteira →](/guias/matt-pocock/workflows/build-paralelo-de-uma-spec-inteira/)
