---
slug: otimizacao-de-imagens-performance
title: 'Otimização de imagens: -39% a -60% de peso e LCP até 55% menor, sem trocar de framework'
description: 'Antes de qualquer migração de arquitetura, o Radar de IA otimizou as imagens e remediu com a mesma matriz Lighthouse 2G/3G/4G/cabo: peso -39% a -60%, LCP -17% a -55%, home 54 para 75 no 4G.'
authors: [josemalyson]
tags: [performance, observabilidade]
date: 2026-12-30
---

**Tese:** antes de trocar de framework, trate a imagem. Num site de conteúdo, a imagem costuma ser o maior peso da página — e foi exatamente o caso aqui. Otimizar imagem, sem tocar na arquitetura, cortou de 39% a 60% do peso transferido e até 55% do LCP, medido na mesma matriz antes e depois.

Este artigo é a parte separada e publicada do plano de migração do site: as melhorias de imagem e otimização entram primeiro, com números, e a migração de arquitetura que vier depois já contará com elas. Assim, o ganho de imagem não se mistura com o ganho de framework — cada efeito é medido na sua etapa.

![Banner do Radar de IA](/img/radar-banner.jpg)

*Radar de IA: o site medido neste artigo, em produção.*

<!-- truncate -->

## 1. O problema, em números

A linha de base foi coletada em 30 de dezembro de 2026 com Lighthouse 13.9.1, cache frio, 3 repetições por página e perfil, mediana como número oficial: 60 medições no total (5 páginas × 4 perfis de rede × 3 repetições).

No perfil 4G (o padrão mobile do Lighthouse), o antes era:

| Página | Score | LCP | Peso |
|---|---:|---:|---:|
| Home | 54 | 7,38 s | 1.786 KB |
| Edição do dia | 46 | 7,11 s | 1.679 KB |
| Índice do Radar | 45 | 6,80 s | 1.664 KB |
| Vídeos | 46 | 6,48 s | 1.468 KB |
| Funcionalidades | 62 | 6,50 s | 1.234 KB |

A composição do peso mostrava o culpado: imagem dominava com 748–1.319 KB por página, contra 185–227 KB de JavaScript, 128–154 KB de fontes e 109 KB de CSS. Dois exemplos concretos: um avatar de 186 KB exibido a 48 px e um GIF de abertura de 733 KB.

## 2. O método: medir, otimizar, remediar igual

O plano de validação foi definido antes da otimização, para a comparação ser honesta:

- **Mesma matriz nos dois lados:** perfis 2G (RTT 600 ms, 250 Kbps, CPU 4×), 3G (300 ms, 700 Kbps, CPU 4×), 4G (150 ms, 1.638,4 Kbps, CPU 4×) e cabo (desktop, 20 ms, 51.200 Kbps, CPU 1×), com throttling simulado registrado.
- **Mesmas páginas:** home, edição do dia, índice do Radar, vídeos e funcionalidades.
- **Mesma estatística:** mediana de 3 repetições, cache frio em cada medição.
- **Limitação declarada:** as medições rodaram com relay local de rede; o throttling simulado é o modo padrão do Lighthouse mobile e é o comparável antes/depois. Número de laboratório não é rede real — em 2G, principalmente, leia como simulação.

## 3. O que foi feito

Cinco frentes, em ordem de impacto:

1. **Variantes responsivas geradas no build.** Banners, avatar e card do Radar ganharam versões WebP/AVIF em 480/800/1200/1600 px, geradas com `sharp` a partir do original versionado — o binário otimizado nasce no build, não entra no repositório. O HTML usa `<picture>` com fallback para o arquivo original.
2. **Splash sem GIF pesado.** O GIF de 733 KB virou WebP animado de cerca de 160 KB.
3. **Avatar no tamanho exibido.** De 186 KB para cerca de 2 KB; o banner mobile, de cerca de 110 KB para cerca de 6 KB.
4. **Prioridade certa.** `fetchPriority="high"` só no elemento LCP; o resto abaixo da dobra com lazy loading.
5. **Dimensões declaradas** em toda imagem, para o navegador reservar o espaço antes do download e não deslocar o layout.

## 4. O depois, na mesma matriz

Remedição idêntica: 60 medições, mediana. Resultado geral: **peso -39% a -60%** e **LCP -17% a -55%** em todos os perfis (2G, 3G, 4G e cabo).

No 4G:

| Página | Score antes → depois | LCP antes → depois | Peso antes → depois |
|---|---|---|---|
| Home | 54 → 75 | 7,38 s → 3,83 s | 1.786 KB → 710 KB |
| Edição do dia | 46 → 65 | 7,11 s → 3,45 s | 1.679 KB → 892 KB |
| Índice do Radar | 45 → 66 | 6,80 s → 3,43 s | 1.664 KB → 886 KB |
| Vídeos | 46 → 67 | 6,48 s → 4,21 s | 1.468 KB → 807 KB |
| Funcionalidades | 62 → 82 | 6,50 s → 3,34 s | 1.234 KB → 665 KB |

O CLS mobile da edição do dia zerou. Acessibilidade e SEO seguiram em 100.

## 5. O que não melhorou — declarado

Artigo de performance sem o que piorou é propaganda. Dois pontos honestos:

- **CLS no cabo persiste** na edição do dia (0,477) e no índice (0,445). Não era imagem; segue declarado para investigação, provavelmente ligado a conteúdo que entra depois do primeiro paint em tela larga.
- **Score 2G da home caiu de 46 para 43**, apesar de peso e LCP melhores. Em perfil extremo, a variância da simulação pesa mais que o ganho; o número fica registrado como está, sem maquiagem.

## 6. Por que isso vem antes da migração

Trocar de framework sem tratar imagem entrega ganho parcial e, pior, atribui ao framework um mérito que era da imagem. A ordem deste plano é deliberada: primeiro a otimização de imagem, publicada e medida; depois, a migração de arquitetura sobre esta base otimizada, remedida com a mesma matriz. O artigo da migração vai poder dizer, com número, o que foi imagem e o que foi arquitetura.

## Fechamento: checklist replicável

Para repetir no seu site, na mesma ordem:

- [ ] Linha de base registrada antes de otimizar: mesma ferramenta, mesmos perfis de rede, mediana de repetições, cache frio?
- [ ] Composição do peso por tipo (imagem, JS, fonte, CSS) identificando o maior culpado antes de otimizar?
- [ ] Variantes responsivas WebP/AVIF geradas no build a partir do original, com fallback?
- [ ] Nenhuma imagem grande exibida pequena (avatar, thumbnail, banner mobile)?
- [ ] GIF pesado substituído por WebP animado ou vídeo curto?
- [ ] `fetchPriority="high"` só no LCP e lazy loading abaixo da dobra?
- [ ] Dimensões declaradas em toda imagem contra deslocamento de layout?
- [ ] Remedição com o método idêntico e o que piorou declarado no relatório?
