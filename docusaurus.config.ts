import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import {themes as prismThemes} from 'prism-react-renderer';
import * as fs from 'fs';
import * as path from 'path';
// @ts-ignore parser puro em JS, testado em scripts/ultimo-radar.test.mjs
import {parseEdicao, escolherArquivo} from './scripts/ultimo-radar.mjs';

/**
 * Feed RSS do Radar diário, gerado no postBuild a partir do front
 * matter de radar/AAAA-MM-DD.mdx (título, descrição, data). Sem
 * dependência nova e sem arquivo estático que envelhece: cada build
 * regenera /radar/rss.xml com as edições existentes.
 */
function radarFeedPlugin() {
  return {
    name: 'radar-feed',
    async postBuild({outDir}: {outDir: string}) {
      const dir = path.join(process.cwd(), 'radar');
      const esc = (t: string) =>
        t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const itens = fs
        .readdirSync(dir)
        .filter((f) => /^\d{4}-\d{2}-\d{2}\.mdx$/.test(f))
        .sort()
        .reverse()
        .slice(0, 30)
        .map((f) => {
          const texto = fs.readFileSync(path.join(dir, f), 'utf8');
          const campo = (nome: string) => {
            const m = new RegExp(`^${nome}:\\s*"?([^"\\n]+)"?`, 'm').exec(texto);
            return m ? m[1].trim() : '';
          };
          const data = f.replace('.mdx', '');
          const url = `https://josemalyson.github.io/radar/${data}/`;
          return [
            '    <item>',
            `      <title>${esc(campo('title') || `Radar ${data}`)}</title>`,
            `      <link>${url}</link>`,
            `      <guid isPermaLink="true">${url}</guid>`,
            `      <pubDate>${new Date(`${data}T11:40:00Z`).toUTCString()}</pubDate>`,
            `      <description>${esc(campo('description'))}</description>`,
            '    </item>',
          ].join('\n');
        });
      const xml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<rss version="2.0"><channel>',
        '  <title>Radar diário · Josemalyson Oliveira</title>',
        '  <link>https://josemalyson.github.io/radar/</link>',
        '  <description>Curadoria diária de IA, engenharia e plataforma, com fonte e link original.</description>',
        '  <language>pt-BR</language>',
        ...itens,
        '</channel></rss>',
        '',
      ].join('\n');
      const destino = path.join(outDir, 'radar');
      fs.mkdirSync(destino, {recursive: true});
      fs.writeFileSync(path.join(destino, 'rss.xml'), xml);
    },
  };
}

/** Expõe os alvos da edição mais recente ao radar vivo da home.
 * Fallback gracioso: qualquer falha avisa e publica vazio, sem quebrar o build. */
function ultimoRadarPlugin() {
  return {
    name: 'ultimo-radar',
    async contentLoaded({actions}: {actions: {setGlobalData: (d: unknown) => void}}) {
      try {
        const dir = path.join(process.cwd(), 'radar');
        const arquivo = escolherArquivo(fs.readdirSync(dir));
        if (!arquivo) throw new Error('nenhuma edição encontrada');
        const r = parseEdicao(fs.readFileSync(path.join(dir, arquivo), 'utf8'), arquivo);
        if (!r.ok) throw new Error(`formato não reconhecido em ${arquivo}`);
        actions.setGlobalData({data: r.data, itens: r.itens});
      } catch (e) {
        console.warn(`[ultimo-radar] radar vivo vazio: ${(e as Error).message}`);
        actions.setGlobalData({data: '', itens: []});
      }
    },
  };
}

const config: Config = {
  title: 'Radar de IA · Josemalyson',
  tagline: 'IA gerando IA — sinais, alvos e força de combate em IA',
  favicon: 'img/favicon.svg',
  url: 'https://josemalyson.github.io',
  baseUrl: '/',
  // GitHub Pages serves a directory index at /path/ and 301s /path to /path/.
  // A sibling path.html 404s the slash form, which is what broke /trilhas/ and
  // the other shared URLs. Every route is emitted as path/index.html.
  trailingSlash: true,
  organizationName: 'Josemalyson',
  projectName: 'josemalyson.github.io',
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  scripts: [
    {
      src: 'https://cloud.umami.is/script.js',
      defer: true,
      'data-website-id': 'fffdf2e1-2fb1-4f78-a946-09c827f3aa42',
    },
  ],
  i18n: {
    defaultLocale: 'pt-BR',
    locales: ['pt-BR', 'en'],
    localeConfigs: {
      'pt-BR': {
        label: 'Português',
        htmlLang: 'pt-BR',
        direction: 'ltr',
      },
      en: {
        label: 'English',
        htmlLang: 'en',
        direction: 'ltr',
      },
    },
  },
  plugins: [
    radarFeedPlugin,
    ultimoRadarPlugin,
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'playbook',
        path: 'playbook',
        routeBasePath: 'playbook/ai-first',
        sidebarPath: require.resolve('./sidebarsPlaybook.ts'),
        breadcrumbs: true,
        showLastUpdateTime: false,
        showLastUpdateAuthor: false,
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'guia-matt-pocock',
        path: 'guias/matt-pocock',
        routeBasePath: 'guias/matt-pocock',
        sidebarPath: require.resolve('./sidebarsGuiaMatt.ts'),
        breadcrumbs: true,
        showLastUpdateTime: false,
        showLastUpdateAuthor: false,
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'guia-bmad',
        path: 'guias/bmad',
        routeBasePath: 'guias/bmad',
        sidebarPath: require.resolve('./sidebarsGuiaBmad.ts'),
        breadcrumbs: true,
        showLastUpdateTime: false,
        showLastUpdateAuthor: false,
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'radar',
        path: 'radar',
        routeBasePath: 'radar',
        sidebarPath: require.resolve('./sidebarsRadar.ts'),
        breadcrumbs: true,
        showLastUpdateTime: false,
        showLastUpdateAuthor: false,
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'labs',
        path: 'labs',
        routeBasePath: 'labs',
        sidebarPath: require.resolve('./sidebarsLabs.ts'),
        breadcrumbs: true,
        showLastUpdateTime: false,
        showLastUpdateAuthor: false,
      },
    ],
    [
      '@docusaurus/plugin-client-redirects',
      {
        redirects: [
          {
            from: '/tutoriais/ai-first-playbook',
            to: '/playbook/ai-first/',
          },
        ],
      },
    ],
  ],
  themes: [
    [
      require.resolve('@easyops-cn/docusaurus-search-local'),
      {
        hashed: true,
        language: ['pt', 'en'],
        indexDocs: true,
        indexBlog: true,
        indexPages: true,
        docsDir: ['docs', 'radar', 'playbook', 'guias/matt-pocock', 'guias/bmad', 'labs'],
        docsRouteBasePath: ['docs', 'radar', 'playbook/ai-first', 'guias/matt-pocock', 'guias/bmad', 'labs'],
        explicitSearchResultPath: true,
        highlightSearchTermsOnTargetPage: true,
      },
    ],
  ],
  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: false,
          routeBasePath: 'docs',
          breadcrumbs: false,
          showLastUpdateTime: false,
          showLastUpdateAuthor: false,
        },
        blog: {
          showReadingTime: true,
          blogTitle: 'Radar semanal',
          blogDescription:
            'Curadoria semanal de engenharia de software, IA aplicada e plataforma, com links para as fontes originais.',
          blogSidebarTitle: 'Posts recentes',
          blogSidebarCount: 10,
          feedOptions: {
            type: ['rss', 'atom'],
            xslt: true,
          },
          onInlineTags: 'warn',
          onInlineAuthors: 'warn',
          onUntruncatedBlogPosts: 'warn',
        },
        theme: {
          customCss: './src/css/custom.css',
        },
        sitemap: {
          lastmod: 'date',
          changefreq: 'weekly',
          priority: 0.5,
          // A pagina de busca e uma casca vazia ate digitar: fora do
          // sitemap (PT e EN), continua acessivel e indexavel por link.
          ignorePatterns: ['/search/**', '/en/search/**'],
        },
      } satisfies Preset.Options,
    ],
  ],
  headTags: [
    {
      tagName: 'link',
      attributes: {
        rel: 'alternate',
        type: 'application/rss+xml',
        title: 'Radar diário · Josemalyson Oliveira',
        href: 'https://josemalyson.github.io/radar/rss.xml',
      },
    },
    {
      // Dados estruturados do site inteiro (todas as paginas, PT e EN):
      // ajuda buscadores a ligar o Radar ao autor e aos perfis oficiais.
      tagName: 'script',
      attributes: {type: 'application/ld+json'},
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite',
            name: 'Radar de IA · Josemalyson',
            url: 'https://josemalyson.github.io/',
            inLanguage: ['pt-BR', 'en'],
            author: {'@id': 'https://josemalyson.github.io/#autor'},
          },
          {
            '@type': 'Person',
            '@id': 'https://josemalyson.github.io/#autor',
            name: 'Josemalyson Oliveira',
            url: 'https://josemalyson.github.io/',
            sameAs: [
              'https://github.com/Josemalyson',
              'https://x.com/josemalyson',
            ],
          },
        ],
      }),
    },
  ],
  themeConfig: {
    image: 'img/radar-banner.jpg',
    metadata: [
      {name: 'author', content: 'Josemalyson Oliveira'},
      {
        name: 'description',
        content:
          'Radar de IA · Josemalyson — IA gerando IA. Todo dia o Radar varre as fontes, separa sinal de ruído e marca os alvos: aplicar agora, estudar em seguida e contexto.',
      },
      {property: 'og:type', content: 'website'},
      {property: 'og:site_name', content: 'Radar de IA · Josemalyson'},
      {
        property: 'og:description',
        content:
          'IA gerando IA — sinais, alvos e força de combate em IA. Curadoria diária com fonte e link original.',
      },
      {name: 'twitter:card', content: 'summary_large_image'},
      {name: 'twitter:site', content: '@josemalyson'},
      {name: 'twitter:creator', content: '@josemalyson'},
      {name: 'theme-color', content: '#070b09'},
      {
        property: 'og:image:alt',
        content: 'Radar de IA · Josemalyson — curadoria diaria de IA',
      },
      {
        name: 'twitter:image:alt',
        content: 'Radar de IA · Josemalyson — curadoria diaria de IA',
      },
      {
        name: 'robots',
        content: 'index, follow, max-image-preview:large, max-snippet:-1',
      },
    ],
    colorMode: {
      defaultMode: 'dark',
      respectPrefersColorScheme: true,
      disableSwitch: false,
    },
    navbar: {
      title: 'Radar de IA · Josemalyson',
      logo: {
        alt: 'Avatar de Josemalyson em pixel art',
        src: 'img/avatar-pixel.svg',
        width: 32,
        height: 32,
      },
      items: [
        {to: '/radar/', label: 'Radar', position: 'left'},
        {to: '/videos/', label: 'Vídeos', position: 'left'},
        {to: '/blog/', label: 'Blog', position: 'left'},
        {to: '/trilhas/', label: 'Trilhas', position: 'left'},
        {
          type: 'dropdown',
          label: 'Guias',
          position: 'left',
          items: [
            {to: '/playbook/ai-first/', label: 'Playbook AI-First', activeBasePath: '/playbook/ai-first/'},
            {to: '/guias/matt-pocock/', label: 'Matt Pocock', activeBasePath: '/guias/matt-pocock/'},
            {to: '/guias/bmad/', label: 'BMAD', activeBasePath: '/guias/bmad/'},
          ],
        },
        {to: '/trending/', label: 'Trending', position: 'left'},
        {to: '/funcionalidades/', label: 'Funcionalidades', position: 'left'},
        {to: '/newsletter/', label: 'Newsletter', position: 'right'},
        {to: '/apoiar/', label: 'Apoiar', position: 'right'},
        {
          href: 'https://www.youtube.com/@JosemalysonOliveira',
          label: 'YouTube',
          position: 'right',
        },
        {
          href: 'https://github.com/Josemalyson',
          label: 'GitHub',
          position: 'right',
        },
        {type: 'localeDropdown', position: 'right'},
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Mapa',
          items: [
            {label: 'Radar diário', to: '/radar/'},
            {label: 'Blog', to: '/blog/'},
            {label: 'Trilhas', to: '/trilhas/'},
            {label: 'Vídeos', to: '/videos/'},
            {label: 'Apoiar', to: '/apoiar/'},
            {label: 'Newsletter', to: '/newsletter/'},
            {label: 'Funcionalidades', to: '/funcionalidades/'},
            {label: 'GitHub Trending', to: '/trending/'},
            {label: 'Nascer e pôr do sol', to: '/nascer-por-do-sol/'},
            {label: 'Tutoriais', href: 'https://josemalyson.github.io/#tutoriais'},
            {label: 'Open source', href: 'https://josemalyson.github.io/#opensource'},
            {label: 'Playbook', to: '/playbook/ai-first/'},
            {label: 'Guia Matt Pocock', to: '/guias/matt-pocock/'},
            {label: 'Guia BMAD', to: '/guias/bmad/'},
            {label: 'Amazon Bedrock', to: '/docs/aws/bedrock/'},
          ],
        },
        {
          title: 'Acompanhe',
          items: [
            {label: 'YouTube — Radar de IA', href: 'https://www.youtube.com/@JosemalysonOliveira'},
            {label: 'Instagram', href: 'https://www.instagram.com/josemalysonoliveira/'},
            {label: 'LinkedIn', href: 'https://br.linkedin.com/in/josemalysonoliveira'},
            {label: 'GitHub', href: 'https://github.com/Josemalyson'},
            {label: 'X', href: 'https://x.com/josemalyson'},
            {label: 'Newsletter — Radar de IA', href: 'https://buttondown.com/josemalyson'},
            {label: 'RSS do Radar', href: 'https://josemalyson.github.io/radar/rss.xml'},
            {label: 'Ko-fi', href: 'https://ko-fi.com/josemalyson'},
          ],
        },
      ],
      copyright: 'Radar de IA · Josemalyson — IA gerando IA · Sinais, alvos e força de combate em IA',
    },
    prism: {
      theme: prismThemes.vsDark,
      darkTheme: prismThemes.vsDark,
      additionalLanguages: ['bash', 'python', 'json'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
