---
title: "2 · Regras de composição"
sidebar_label: "2 · Regras de composição"
description: "2 · Regras de composição Regras de composição Antes dos workflows, o que vale sobre como as skills se conectam. Vem das notas de versão e d…"
hide_title: true
published: "2026-11-14"
reading_minutes: 3
pagination_prev: "escolha-a-rota"
pagination_next: "workflows/fluxo-principal-idea-ate-entrega"
---

*2 · Regras de composição*

# Regras de composição

Antes dos workflows, vale o que as notas de versão e as páginas estabelecem sobre como as skills se conectam — não suposição. As oito regras abaixo são todas verificadas nas fontes.

## 1. Como as skills se chamam

- **Skill chama skill pela Skill tool, não por nome.** Na v1.3, Matt Pocock trocou "rode /grilling" por "chame a Skill tool com grilling", porque nomear outra skill em texto não garantia que ela carregasse. verificado
- **Uma skill voltada ao usuário não chama outra voltada ao usuário.** A nota v1.3 diz que uma skill não pode chamar uma skill acionada pelo usuário. Quem orquestra precisa ser o humano. verificado
- **Instalar uma skill sozinha pode não funcionar.** `grill-me` e `grill-with-docs` dependem de `grilling`, e `grill-with-docs` também depende de `domain-modeling`. verificado

## 2. Tickets, mapas e paralelismo

- **Tickets gerados pelo to-tickets não passam por triage.** Eles já nascem prontos para agente. O triage é para trabalho que chegou de fora. verificado
- **Wayfinder não constrói.** Ele mapeia e faz handoff. Ao fechar o mapa, o número dele é passado para o to-spec. verificado
- **Implement não roda em paralelo no mesmo checkout.** A página do implement cita um relato de commits caindo na sessão errada. Para build paralelo, a ferramenta é o implement-spec. verificado
- **Tickets do to-tickets viram sub-issues da issue de origem.** O `## Blocked by` some quando os bloqueios já são arestas nativas do tracker. Fonte: CHANGELOG 1.3.2 (#1188). verificado

## 3. Contexto de subagentes

- **Subagente começa com contexto novo, nunca com fork da conversa.** Desde a v1.3.2, implement-spec, code-review, codebase-design, improve-codebase-architecture, wayfinder, research, grilling e chief-of-staff dizem isso de forma explícita. Alguns harnesses (Codex) fazem fork por padrão e jogam fora o contexto limpo que justifica o subagente. Fonte: commit [7739eae](https://github.com/mattpocock/skills/commit/7739eae) (#1341). verificado

## Checklist final

- [ ] Chamadas entre skills feitas pela Skill tool, com orquestração humana
- [ ] Dependências instaladas junto (`grilling`, `domain-modeling`)
- [ ] Tickets do to-tickets fora do triage; wayfinder apenas mapeando
- [ ] Subagentes sempre com contexto novo
- [ ] Navegação: [← 1 · Escolha a rota](/guias/matt-pocock/escolha-a-rota/) · [Fluxo principal: ideia até entrega →](/guias/matt-pocock/workflows/fluxo-principal-idea-ate-entrega/)
