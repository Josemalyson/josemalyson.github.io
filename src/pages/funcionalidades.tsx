import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {usePluginData} from '@docusaurus/useGlobalData';
import {Icon, MissionBadge, type IconName} from '@site/src/components/identidade';
import styles from './funcionalidades.module.css';

type Feature = {
  icon: IconName;
  href: string;
  latestEdition?: boolean;
  pt: {name: string; what: string; steps: string[]; cta: string};
  en: {name: string; what: string; steps: string[]; cta: string};
};

const FEATURES: Feature[] = [
  {
    icon: 'alvo', href: '/radar/', latestEdition: true,
    pt: {name: 'Mirar alvo e gerar prompt', what: 'Transforma um artigo do Radar em um prompt de implementação pronto para colar no seu agente de código.', steps: ['Abra a edição mais recente do Radar.', 'No card do artigo, toque em “Mirar alvo e gerar prompt”.', 'Copie o prompt e cole no seu agente.'], cta: 'Usar na edição mais recente'},
    en: {name: 'Aim at a target and generate a prompt', what: 'Turns a Radar article into an implementation prompt ready to paste into your coding agent.', steps: ['Open the latest Radar edition.', 'On the article card, tap “Aim at target and generate prompt”.', 'Copy the prompt and paste it into your agent.'], cta: 'Use it in the latest edition'},
  },
  {
    icon: 'busca', href: '/radar/', latestEdition: true,
    pt: {name: 'Busca instantânea na edição', what: 'Filtra os itens do dia enquanto você digita, por título, fonte ou tema.', steps: ['Abra uma edição do Radar.', 'Digite no campo “Buscar nesta edição”.', 'Limpe a busca para voltar à lista completa.'], cta: 'Buscar na edição mais recente'},
    en: {name: 'Instant search within an edition', what: 'Filters the day’s items as you type, by title, source, or theme.', steps: ['Open a Radar edition.', 'Type in the “Search this edition” field.', 'Clear the search to return to the full list.'], cta: 'Search the latest edition'},
  },
  {
    icon: 'sinal', href: '/radar/', latestEdition: true,
    pt: {name: 'Compartilhar edição', what: 'Envia o link da edição do dia para quem você quiser, ou copia o link com um toque.', steps: ['Abra a edição que quer compartilhar.', 'Toque em “Compartilhar edição”.', 'Escolha o aplicativo ou cole o link copiado.'], cta: 'Compartilhar a edição mais recente'},
    en: {name: 'Share an edition', what: 'Sends the day’s edition link to anyone, or copies the link with one tap.', steps: ['Open the edition you want to share.', 'Tap “Share this edition”.', 'Pick an app or paste the copied link.'], cta: 'Share the latest edition'},
  },
  {
    icon: 'reconhecimento', href: '/radar/', latestEdition: true,
    pt: {name: 'Filtros por faixa e tema', what: 'Mostra só o que importa agora: aplicar agora, estudar em seguida, contexto, ou um tema específico.', steps: ['Abra uma edição do Radar.', 'Toque em uma faixa ou em um tema.', 'Combine os dois e limpe quando quiser.'], cta: 'Filtrar a edição mais recente'},
    en: {name: 'Filters by band and theme', what: 'Shows only what matters now: apply now, study next, context, or a specific theme.', steps: ['Open a Radar edition.', 'Tap a band or a theme.', 'Combine both and clear anytime.'], cta: 'Filter the latest edition'},
  },
  {
    icon: 'radar', href: '/radar/',
    pt: {name: 'RadarScope', what: 'A tela do radar com os sinais da edição mais recente: cada ponto é um item real, na faixa dele.', steps: ['Abra o Radar diário.', 'Veja os pontos por faixa na tela do radar.', 'Abra a edição para ler os itens.'], cta: 'Ver a tela do radar'},
    en: {name: 'RadarScope', what: 'The radar screen with the latest edition’s signals: each blip is a real item, in its band.', steps: ['Open the daily Radar.', 'See the blips by band on the radar screen.', 'Open the edition to read the items.'], cta: 'See the radar screen'},
  },
  {
    icon: 'busca', href: '/search/',
    pt: {name: 'Busca geral do site', what: 'Encontra qualquer conteúdo do site: edições, blog, guias, trilhas e vídeos.', steps: ['Abra a busca ou toque na lupa no topo.', 'Digite o termo que procura.', 'Abra o resultado.'], cta: 'Buscar no site'},
    en: {name: 'Site-wide search', what: 'Finds any content on the site: editions, blog, guides, trails, and videos.', steps: ['Open search or tap the magnifier at the top.', 'Type what you are looking for.', 'Open the result.'], cta: 'Search the site'},
  },
  {
    icon: 'videos', href: '/videos/',
    pt: {name: 'Vídeos selecionados', what: 'Os vídeos que valem seu tempo, selecionados e resumidos, com link direto para assistir.', steps: ['Abra a página de vídeos.', 'Leia o resumo e escolha.', 'Toque para assistir.'], cta: 'Ver os vídeos'},
    en: {name: 'Selected videos', what: 'Videos worth your time, selected and summarized, with a direct link to watch.', steps: ['Open the videos page.', 'Read the summary and pick one.', 'Tap to watch.'], cta: 'See the videos'},
  },
  {
    icon: 'newsletter', href: '/newsletter/',
    pt: {name: 'Newsletter diária', what: 'Os destaques do Radar no seu e-mail, todo dia, grátis e com descadastro em um clique.', steps: ['Abra a página da newsletter.', 'Informe seu e-mail.', 'Confirme pelo e-mail que chega em seguida.'], cta: 'Assinar grátis'},
    en: {name: 'Daily newsletter', what: 'The Radar highlights in your inbox, every day, free, with one-click unsubscribe. The briefing is published in Portuguese.', steps: ['Open the newsletter page.', 'Enter your email.', 'Confirm through the email that arrives next.'], cta: 'Subscribe free'},
  },
  {
    icon: 'rss', href: 'https://josemalyson.github.io/radar/rss.xml',
    pt: {name: 'RSS do Radar', what: 'Assine o Radar no seu leitor de RSS e receba cada edição nova sem depender de rede social.', steps: ['Copie o endereço do feed.', 'Cole no seu leitor de RSS.', 'Pronto: cada edição chega sozinha.'], cta: 'Abrir o feed RSS'},
    en: {name: 'Radar RSS feed', what: 'Subscribe to the Radar in your RSS reader and get each new edition without relying on social networks.', steps: ['Copy the feed address.', 'Paste it into your RSS reader.', 'Done: each edition arrives on its own.'], cta: 'Open the RSS feed'},
  },
  {
    icon: 'sinal', href: 'https://josemalyson.github.io/llms.txt',
    pt: {name: 'Índice para agentes (llms.txt)', what: 'Um mapa do site em texto simples, feito para agentes de IA lerem: onde está o Radar do dia, a newsletter, os vídeos e como citar as fontes.', steps: ['Copie o endereço do llms.txt.', 'Cole no seu agente ou modelo de linguagem.', 'Peça, por exemplo: “leia o llms.txt e resuma a edição de hoje citando as fontes”.'], cta: 'Abrir o llms.txt'},
    en: {name: 'Index for agents (llms.txt)', what: 'A plain-text map of the site, made for AI agents to read: where the daily Radar, newsletter, and videos live, and how to cite sources.', steps: ['Copy the llms.txt address.', 'Paste it into your agent or language model.', 'Ask, for example: “read llms.txt and summarize today’s edition citing the sources”.'], cta: 'Open llms.txt'},
  },
  {
    icon: 'cafe', href: '/apoiar/',
    pt: {name: 'Apoiar com um café', what: 'O conteúdo é gratuito para todo mundo; quem quiser pode apoiar o Radar com um cafezinho via Pix.', steps: ['Abra a página de apoio.', 'Escolha o valor no aplicativo do seu banco, o que fizer sentido para você.', 'Pague pelo Pix e obrigado.'], cta: 'Apoiar o Radar'},
    en: {name: 'Support with a coffee', what: 'The content is free for everyone; if you like, you can support the Radar with a coffee via Pix.', steps: ['Open the support page.', 'Pick the amount in your bank app, whatever makes sense to you.', 'Pay with Pix, and thank you.'], cta: 'Support the Radar'},
  },
  {
    icon: 'guias', href: '/trilhas/',
    pt: {name: 'Guias, blog e trilhas', what: 'Conteúdo para aprofundar: guias passo a passo, artigos do blog e trilhas de aprendizado com laboratórios.', steps: ['Escolha trilhas, blog ou um guia no menu.', 'Siga os passos na ordem.', 'Use “Mirar alvo” para implementar com seu agente.'], cta: 'Explorar as trilhas'},
    en: {name: 'Guides, blog, and trails', what: 'Content to go deeper: step-by-step guides, blog articles, and learning trails with labs.', steps: ['Pick trails, blog, or a guide in the menu.', 'Follow the steps in order.', 'Use “Aim at target” to implement with your agent.'], cta: 'Explore the trails'},
  },
  {
    icon: 'radar', href: '/trending/',
    pt: {name: 'GitHub Trending', what: 'O ranking oficial do GitHub Trending: quem mais ganhou estrelas hoje, na semana ou no mês, com filtro por linguagem.', steps: ['Abra o GitHub Trending.', 'Escolha a janela: diário, semanal ou mensal.', 'Filtre por linguagem e abra o repositório.'], cta: 'Ver os mais estrelados'},
    en: {name: 'GitHub Trending', what: 'The official GitHub Trending ranking: who gained the most stars today, this week, or this month, filterable by language.', steps: ['Open GitHub Trending.', 'Pick the window: daily, weekly, or monthly.', 'Filter by language and open the repository.'], cta: 'See the most starred'},
  },
  {
    icon: 'sol', href: '/nascer-por-do-sol/',
    pt: {name: 'Nascer e pôr do sol', what: 'Mostra, para o lugar onde você está, a que horas o sol nasce e se põe e em que direção olhar, com uma seta grande de bússola que gira com o celular. O cálculo é feito no seu aparelho: a localização não sai do navegador.', steps: ['Abra a página e toque em “Usar minha localização”.', 'Veja o próximo nascer ou pôr, a contagem e os cartões do dia com hora dourada.', 'Gire o corpo seguindo a seta: quando ela apontar para cima e ficar verde, é ali.'], cta: 'Ver o nascer e o pôr do sol'},
    en: {name: 'Sunrise and sunset', what: 'Shows, for the place where you are, what time the sun rises and sets and which direction to look, with a big compass arrow that rotates with your phone. The calculation runs on your device: your location never leaves the browser.', steps: ['Open the page and tap “Use my location”.', 'See the next sunrise or sunset, the countdown, and the day cards with golden hour.', 'Turn your body following the arrow: when it points up and turns green, that is the spot.'], cta: 'See sunrise and sunset'},
  },
  {
    icon: 'sinal', href: '/en/',
    pt: {name: 'Português e inglês', what: 'O site inteiro nos dois idiomas: troque pelo seletor no topo, sem perder a página em que você está.', steps: ['Toque no seletor de idioma no topo.', 'Escolha Português ou English.', 'Continue de onde estava.'], cta: 'Ver a versão em inglês'},
    en: {name: 'Portuguese and English', what: 'The whole site in both languages: switch from the selector at the top without losing your page.', steps: ['Tap the language selector at the top.', 'Choose Português or English.', 'Continue where you were.'], cta: 'See the Portuguese version'},
  },
  {
    icon: 'radar', href: '/radar/', latestEdition: true,
    pt: {name: 'Progresso de leitura', what: 'Uma barra fina no topo mostra quanto da página você já leu e quanto falta, em qualquer página do site.', steps: ['Abra uma edição do Radar ou um guia.', 'Role a página e veja a barra verde no topo avançar.', 'No fim da página, a barra chega a 100%.'], cta: 'Testar na edição mais recente'},
    en: {name: 'Reading progress', what: 'A thin bar at the top shows how much of the page you have read and how much is left, on every page of the site.', steps: ['Open a Radar edition or a guide.', 'Scroll and watch the green bar at the top advance.', 'At the end of the page, the bar reaches 100%.'], cta: 'Try it in the latest edition'},
  },
  {
    icon: 'sinal', href: '/radar/', latestEdition: true,
    pt: {name: 'Salvar para ler depois', what: 'Guarda qualquer página do site no seu aparelho para voltar nela quando tiver tempo, sem conta e sem cadastro.', steps: ['Abra a edição, artigo ou guia que quer guardar.', 'Toque no marcador no canto inferior esquerdo e em “Salvar esta página”.', 'Quando voltar, toque no marcador e abra o salvo.'], cta: 'Salvar a edição mais recente'},
    en: {name: 'Save for later', what: 'Keeps any page of the site on your device so you can come back when you have time, with no account and no sign-up.', steps: ['Open the edition, article, or guide you want to keep.', 'Tap the bookmark at the bottom left and choose “Save this page”.', 'When you return, tap the bookmark and open the saved page.'], cta: 'Save the latest edition'},
  },
  {
    icon: 'sinal', href: '/radar/', latestEdition: true,
    pt: {name: 'Tamanho do texto', what: 'Deixa a letra de qualquer página maior ou menor, do seu jeito, e guarda a escolha no seu aparelho para as próximas visitas.', steps: ['Abra qualquer página do site.', 'Use os botões A− e A+ no canto inferior esquerdo.', 'A escolha fica guardada: volte quando quiser e o tamanho continua.'], cta: 'Testar na edição mais recente'},
    en: {name: 'Text size', what: 'Makes the text on any page larger or smaller, your way, and keeps the choice on your device for your next visits.', steps: ['Open any page of the site.', 'Use the A− and A+ buttons at the bottom left.', 'The choice is kept: come back anytime and the size stays.'], cta: 'Try it in the latest edition'},
  },
  {
    icon: 'sinal', href: '/radar/', latestEdition: true,
    pt: {name: 'Ouvir esta página', what: 'A voz do seu próprio navegador lê a página em voz alta, sem custo e sem enviar o texto para fora: bom para acompanhar a edição andando, dirigindo ou descansando os olhos.', steps: ['Abra qualquer página do site.', 'Toque em “Ouvir” no canto inferior esquerdo.', 'Pause, continue ou pare quando quiser; trocar de página para a leitura.'], cta: 'Ouvir a edição mais recente'},
    en: {name: 'Listen to this page', what: 'Your own browser voice reads the page aloud, at no cost and without sending the text anywhere: handy for following an edition while walking, driving, or resting your eyes.', steps: ['Open any page of the site.', 'Tap “Listen” at the bottom left.', 'Pause, resume, or stop anytime; leaving the page stops the reading.'], cta: 'Listen to the latest edition'},
  },
];

export default function Funcionalidades(): React.ReactElement {
  const {i18n} = useDocusaurusContext();
  const en = i18n.currentLocale === 'en';
  const ultimo = usePluginData('ultimo-radar') as {data?: string} | undefined;
  const latestHref = ultimo?.data ? `/radar/${ultimo.data}/` : '/radar/';
  return (
    <Layout
      title={en ? 'Features — AI Radar' : 'Funcionalidades — Radar de IA'}
      description={
        en
          ? 'Everything you can do on the AI Radar site, explained in plain words, with a direct link to use each feature.'
          : 'Tudo o que dá para fazer no site do Radar de IA, explicado em linguagem simples, com link direto para usar cada funcionalidade.'
      }>
      <main className={`container margin-vert--lg ${styles.main}`}>
        <p className={styles.badgeRow}>
          <MissionBadge>{en ? 'Site features · direct links' : 'Funcionalidades do site · links diretos'}</MissionBadge>
        </p>
        <h1 className="titulo-pagina">
          <Icon name="radar" size={30} /> {en ? 'Features' : 'Funcionalidades'}
        </h1>
        <p className={styles.intro}>
          {en
            ? 'Everything on this site is free. Here is what each feature does for you, how to use it in a few steps, and a button that takes you straight there.'
            : 'Tudo neste site é gratuito. Aqui está o que cada funcionalidade faz por você, como usar em poucos passos e um botão que leva direto ao uso.'}
        </p>
        <div className={styles.grid}>
          {FEATURES.map((f) => {
            const t = en ? f.en : f.pt;
            const href = f.latestEdition ? latestHref : en && f.href === '/en/' ? '/' : f.href;
            const external = href.startsWith('http') || href === '/search/' || href === '/en/' || href === '/';
            const anchorHref = href === '/search/' && en ? '/en/search/' : href;
            return (
              <article key={t.name} className={styles.card}>
                <h2 className={styles.cardTitle}>
                  <span className={styles.cardIcon}><Icon name={f.icon} size={22} /></span> {t.name}
                </h2>
                <p className={styles.what}>{t.what}</p>
                <ol className={styles.steps}>
                  {t.steps.map((s) => <li key={s}>{s}</li>)}
                </ol>
                {external ? (
                  <a className={styles.cta} href={anchorHref}>{t.cta} <span aria-hidden="true">↗</span></a>
                ) : (
                  <Link className={styles.cta} to={href}>{t.cta} <span aria-hidden="true">→</span></Link>
                )}
              </article>
            );
          })}
        </div>
      </main>
    </Layout>
  );
}
