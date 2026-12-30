# AGENTS.md

Instruções para agentes de código neste repositório. Leia também `README.md`
(como publicar conteúdo) e `DESIGN.md` (regras visuais).

## Projeto

Site estático bilíngue (`pt-BR` padrão, `en` em `/en/`) em Docusaurus 3.10,
React 18 e TypeScript, publicado no GitHub Pages. Sem backend e sem banco.

## Comandos

```bash
npm ci
npm start             # dev, um idioma por vez
npm run typecheck
npm run build         # os dois idiomas; falha em link ou âncora quebrada
npm run check:rotas   # depois do deploy, contra o site publicado
```

Node 20 ou superior. O CI ainda usa Node 20, que está sem suporte.

## Mapa

| Caminho | Conteúdo |
|---|---|
| `radar/` | edições diárias em MDX (**geradas**) |
| `blog/`, `docs/`, `playbook/`, `guias/` | conteúdo em Markdown |
| `i18n/en/` | espelho em inglês |
| `static/trilhas/<slug>/` | labs em HTML autocontido |
| `src/data/` | trilhas, vídeos, tutoriais |
| `src/components/`, `src/pages/`, `src/theme/` | interface |
| `docusaurus.config.ts` | plugins, incluindo RSS e radar vivo |

## Não edite à mão

- `radar/*.mdx` e `sidebarsRadar.ts`: saída de `gerar_pagina_radar.py`, que
  fica fora deste repositório.
- `labs/`: gerado por `python3 scripts/gerar_indice_labs.py`.
- Banners em pixel art com o avatar (`static/img/*-banner.jpg`): não
  substitua nem remova sem pedido explícito.
- `index.html`, `404.html`, `assets/`, `en/`, `trilhas/`, `img/`, `videos/` e
  `tutoriais/` na raiz: build legado. Nunca copie `build/` para a raiz.

## Contratos

- O plugin `ultimo-radar` lê a edição mais recente (`itens={[ ... ]}`, itens
  com `titulo`, `url` e `cor`). Se o formato mudar, ele avisa e publica
  dados vazios — nunca quebra o build. Parser puro em
  `scripts/ultimo-radar.mjs`, testes em `scripts/ultimo-radar.test.mjs`
  (`npm run test:ultimo-radar`).
- `trailingSlash: true`: toda rota é `pasta/index.html`.
- `onBrokenLinks` e `onBrokenAnchors` estão em `throw`.

## Convenções

- Texto de interface em componentes: `pt-BR` e `en` juntos.
- Cores, espaços e raios por token; não crie hex novo sem registrar no
  `DESIGN.md`.
- Estilo de componente em CSS Module; global só em `src/css/custom.css`.
- Sem emoji na interface; use `components/identidade/icons.tsx`.
- Dependência nova só com justificativa registrada.

## Privacidade (obrigatório antes de publicar)

Sem nome de empregador ou cliente, dados de família, valores financeiros,
caminhos internos, links de cofre privado ou links de rastreio de newsletter.

## Git e entrega

- Mudanças agrupadas em lote único autorizado, aplicadas na `main`;
  deploy pelo GitHub Actions e verificação ao vivo depois.

## Pronto significa

1. `npm run typecheck` e `npm run build` passam.
2. Mudança visual conferida em 390px e 1280px, nos temas claro e escuro.
3. Teclado e `prefers-reduced-motion` respeitados.
4. `README.md`, `DESIGN.md` e este arquivo atualizados se a regra mudou.
5. O reporte diz o que foi verificado (incl. mobile renderizado) e o que não foi.
