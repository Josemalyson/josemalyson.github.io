---
title: "BMAD do zero ao push"
sidebar_label: "Introdução"
description: "Guia de bolso · BMAD Method 6.12.4 BMAD do zero ao push Material de estudo do BMAD Method (https://github.com/bmad-code-org/BMAD-METHOD), l…"
hide_title: true
published: "2026-11-14"
reading_minutes: 3
pagination_prev: null
pagination_next: "como-invocar"
slug: "/"
---

*Guia de bolso · BMAD Method 6.12.4*

# BMAD do zero ao push

![Banner do Radar de IA](/img/radar-banner.jpg)

*Legenda: o guia BMAD organiza, em 29 passos executáveis, o caminho do brief inicial ao commit local — o push e o merge permanecem decisões humanas.*

Material de estudo do [BMAD Method](https://github.com/bmad-code-org/BMAD-METHOD), linha estável **v6.12.4** (npm `latest` em 14/11/2026; documentação no branch `V6.12`). Não se trata de projeto próprio nem de oferta de serviço: é um recorte de estudo, com versão fixada para que comandos e nomes de skills não se misturem entre linhas do método.

## 1. O que o guia recorta

O guia recorta o passo a passo executável do [playbook AI-First v0.4](/playbook/ai-first/): 29 passos, do 00 ao 28, com os comandos, o quality gate de pre-commit e o loop de autocorreção. Cada passo leva ao seguinte, na ordem da rota completa.

## 2. Por que a versão é fixada

O site `docs.bmad-method.org` já documenta a **v7 preview alpha**, com outro instalador e outros nomes. Skills e comandos não devem ser misturados entre versões. Por isso a instalação fixa `bmad-method@6.12.4`.

## 3. Como ler os selos de evidência

- **[REAL]** = saída capturada no ensaio de 14/11/2026.
- **[APROXIMADO]** = depende do modelo: o texto varia, mas arquivos e pastas vêm do código dos skills instalados.

## 4. A rota completa

A sequência é: brief → PRD → validate → spine → épicos/stories → readiness → sprint planning → build → code review → retro. O `bmad-build` faz commit local e **nunca faz push**. O merge é sempre humano.

O outro guia de bolso é o de [Matt Pocock](/guias/matt-pocock/), com os workflows do repositório `mattpocock/skills`.

## Checklist final

- [ ] Versão fixada em `bmad-method@6.12.4`, sem misturar skills da v7 preview alpha
- [ ] Selos [REAL] e [APROXIMADO] distinguidos antes de confiar em uma saída
- [ ] Rota completa conhecida: do brief à retro, com merge sempre humano
- [ ] Próximo passo: [Como invocar um skill →](/guias/bmad/como-invocar/)
