# DESIGN.md: Radar de IA · Josemalyson

Fonte de verdade visual do site. Os valores vivem em `src/css/custom.css`;
se o código e este arquivo divergirem, corrija os dois no mesmo PR.

## Identidade

Um console de radar: varrer fontes, separar sinal de ruído e marcar alvos.
Tagline: "Sinais, alvos e força de combate em IA".

Princípios:

1. **Cor é sinal.** Vermelho e amarelo indicam prioridade, nunca decoração.
2. **O Josemalyson é o protagonista.** Na home, o radar vivo roda dentro do
   monitor da arte dele; o resto é quieto.
3. **Conteúdo real.** O radar mostra itens da última edição, sem dado fictício.
4. **Escuro primeiro.** Sem preferência do sistema, abre escuro; com
   preferência clara, respeita o sistema (`respectPrefersColorScheme`).

## Cores

| Token | Escuro | Claro | Uso |
|---|---|---|---|
| `--ifm-background-color` | `#070b09` | `#f7faf8` | fundo da página |
| `--surface` | `#0f1612` | `#edf3ef` | cards e painéis |
| `--surface-2` | `#16201a` | `#e2ebe5` | ativo e botões |
| `--hairline` | `#223128` | `#d5e0d9` | bordas de 1px |
| `--ink` | `#eef5f0` | `#0d1a12` | texto principal |
| `--muted` | `#c3d0c7` | `#3b4d42` | texto secundário |
| `--subtle` | `#97a89d` | `#526459` | metadados |
| `--accent` | `#3ddc84` | `#126b3c` | foco, hover, item ativo |

Contraste medido sobre `--surface` (WCAG pede 4,5:1 para texto normal):
`--ink` 16,6 e 15,9; `--subtle` 7,3 e 5,6; `--accent` 10,3 e 5,8.
`--signal-red` no escuro dá 3,8: use só em ícones e marcadores, não em texto
pequeno. Para texto de prioridade, use os tokens `--priority-*`.

## Vocabulário de prioridade

| Cor | Rótulo | Metáfora | Ícone |
|---|---|---|---|
| vermelho | Aplicar agora | Alvo prioritário | `alvo` |
| amarelo | Estudar em seguida | Reconhecimento | `reconhecimento` |
| verde | Contexto | Terreno | `terreno` |

A cor sempre vem acompanhada de rótulo ou ícone.

## Nascer e pôr do sol

A página `/nascer-por-do-sol/` é um instrumento (bússola solar), não uma
seção editorial: além dos tokens do console, usa duas cores de sinal do
próprio evento, definidas em `src/pages/nascer-por-do-sol.module.css`.
Cor continua sendo sinal: dourado = nascer, laranja = pôr, e o verde de
alinhamento da seta é o `--accent` do site.

| Token | Escuro | Claro | Uso |
|---|---|---|---|
| `--sol-nascer` | `#ffb340` | `#9a5b00` | marcador, seta e texto do nascer |
| `--sol-por` | `#ff7a45` | `#c23c12` | marcador, seta e texto do pôr |
| `--sol-agora` | `#ffd23d` | `#e8a400` | círculo do sol agora na bússola |
| `--sol-nascer-bg` | `#2a2010` | `#fdf3dd` | fundo suave do cartão do nascer |
| `--sol-por-bg` | `#2c1810` | `#fdeae2` | fundo suave do cartão do pôr |

O botão principal de localização usa gradiente laranja `#e06a1f` →
`#c2430f` com texto branco em negrito (ação do evento, não decoração).

## Tipografia

- Títulos: **Chakra Petch** 600/700.
- Texto: **IBM Plex Sans** 400/500/600, base de 16px e entrelinha 1,6.
- Código e metadados: **Geist Mono**.
- Fontes servidas pelo próprio site (`@fontsource`), sem CDN.
- Rótulos em frase normal, sem caixa alta.

## Espaço e forma

- Escala: `--space-1` a `--space-5` = 0,5 / 0,75 / 1 / 1,5 / 2,5 rem.
- Cards/seções empilhados: `--space-stack` (= `--space-4`, 1,5 rem) aplicado
  como `gap` pelo pai; filho não declara `margin-top` próprio (evita respiro
  desigual/colado entre cards vizinhos). Contagens/legendas quebram por item
  inteiro (`flex-wrap` + `gap`), nunca em colunas fixas com `nowrap`.
- Raios: `--radius-md` 8px (controles), `--radius-lg` 12px (cards).
- Círculo é reservado ao radar, a pontos de sinal e a pílulas.

## Componentes

| Componente | Papel |
|---|---|
| `RadarVivo` | radar interativo da home |
| `RadarIndice` | índice das edições e tela estática |
| `RadarDia` | edição diária com filtros |
| `identidade/` | `MissionBadge`, `SectionBanner`, `SignalLegend`, `SectionCard`, CTAs e ícones |

Ícones: grade 24x24, traço 1,8, `currentColor`, sem emoji na interface.

## Movimento

- Animações de destaque: varredura (6s), travamento da mira (0,45s) e o
  vapor do café, sutil.
- A constante `VOLTA` do `RadarVivo` deve ser igual à duração no CSS.
- `prefers-reduced-motion` desliga varredura, brilho, vapor e transição da mira.

## Responsivo e acessibilidade

- 997px: ponto em que o Docusaurus troca para o menu mobile.
- 997 a 1440px: a navbar esconde ícones, YouTube e GitHub.
- 997 a 1100px: o título da navbar some e o logo fica.
- `RadarIndice` usa container query (46rem), pois divide espaço com a sidebar.
- Alvo de toque de 44px em controles. Os pontos do radar são atalho visual
  (fora da tabulação); a navegação acessível é Anterior/Próximo alvo (44px)
  com `aria-live` na ficha.

## Imagens e avatar

Os banners `radar`, `trilhas`, `videos` e `newsletter` são pixel art com o
avatar do Josemalyson e fazem parte da identidade. **Não substitua, redesenhe
nem remova o avatar sem pedido explícito.** O mesmo vale para o avatar da
navbar.

A posição do radar vivo (`.tela`) é medida sobre `radar-banner.jpg`. Se a
arte mudar, meça de novo `left`, `top`, `width` e `height`.

## Performance de imagem

Variantes responsivas WebP/AVIF dos banners, do avatar e do splash são
geradas no build por `scripts/gerar_imagens_otimizadas.mjs` (dependência
`sharp`, devDependency — justificativa: binários otimizados não vivem no
repo; nascem dos originais versionados a cada build) em
`static/img/otimizado/` (gitignored). Componentes usam `<picture>` com
`srcset`/`sizes`, fallback no arquivo original, dimensões declaradas,
`loading="lazy"` fora da dobra e `fetchPriority="high"` só no LCP
(hero do radar vivo e banner eager). Medido em 2026-12-30: banner mobile
~110 KB → ~6 KB; splash 733 KB (GIF) → ~160 KB (WebP animado); avatar
186 KB → ~2 KB no tamanho exibido.

## Trilhas

Depois de adicionar um lab, rode `python3 scripts/tema_trilhas.py`.

## Dívidas conhecidas

- Os labs trocam cores declaradas em variáveis hex; cores fixas dentro deles
  permanecem.

## Skills externas aplicadas (2026-12-30)

Fonte: [MengTo/Skills](https://github.com/MengTo/Skills) (pedido do
Josemalyson). Aplicadas em modo avançado, adaptadas ao console — não
copiar identidade, layout nem assets de lá:

- `no-ai-design-slop` / `audit-ai-design-slop`: gate de qualidade;
  preservar a direção escolhida, um ponto focal por tela, movimento só
  quando explica estado/hierarquia.
- `beautiful-shadows`: elevação neutra em camadas (`--shadow-sm`,
  `--shadow-card`, `--shadow-lg`), sem glow colorido e sem misturar
  escalas de sombra no mesmo componente.
- `animation-on-scroll`: reveal uma vez via IntersectionObserver
  (`.reveal-on-scroll`), curto e sem blur; movimento reduzido e sem JS
  nunca escondem conteúdo. Bloco mais alto que a janela nunca é
  escondido como bloco — os filhos animam um a um — e o observer
  revela com qualquer pixel visível (bug 2027-01-01: limiar de 12%
  era inatingível para seções gigantes e os cards ficavam em
  branco; lógica em `src/theme/reveal-logica.mjs`, regressão em
  `scripts/reveal.test.mjs`).
- **Regra (Josemalyson, 2026-12-30): melhoria sempre em todas as
  páginas.** Nada de aplicar só na home. O reveal é marcado
  automaticamente pelo Root em seções, artigos e cards de qualquer
  rota — radar, página do dia, funcionalidades, trending, blog,
  guias, vídeos, newsletter, apoiar, trilhas, busca, 404, PT e EN —
  e de páginas futuras, só abaixo da dobra. Toda melhoria nova de
  design/movimento segue o mesmo critério: global ou declarada.
- `optimize-web-animations`: animação infinita fora da tela pausa
  (`.is-offscreen`) e aba oculta pausa tudo; cleanup de observers e
  listeners no Root.
