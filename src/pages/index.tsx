import React, {type ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import {usePluginData} from '@docusaurus/useGlobalData';
import Head from '@docusaurus/Head';
import {
  areas,
  formatDate,
  headline,
  methodNote,
  methodSteps,
  projects,
  text,
  tutorials,
} from '@site/src/data/site';
import {trailCount, trailThemes} from '@site/src/data/trails';
import {
  CtaNewsletter,
  Icon,
  MissionBadge,
  SectionBanner,
  SectionCard,
  SignalLegend,
} from '@site/src/components/identidade';
import RadarVivo from '@site/src/components/RadarVivo';
import styles from './index.module.css';

function External({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}

export default function Home(): ReactNode {
  const {i18n} = useDocusaurusContext();
  const locale = i18n.currentLocale;
  const en = locale === 'en';
  // projetos públicos exibidos aqui (lista curta, sem inventário completo)
  const publicProjects = projects.filter((p) => p.name === 'custom-skills');
  const ultimoRadar = usePluginData('ultimo-radar') as {data?: string} | undefined;
  const edicaoDoDia = ultimoRadar?.data ? `/radar/${ultimoRadar.data}/` : '/radar/';

  return (
    <Layout
      title={en ? 'Radar, tutorials, trails, and videos' : 'Radar, tutoriais, trilhas e vídeos'}
      description={
        en
          ? 'Josemalyson Oliveira, Staff Engineer. Daily Radar of what I read and select, versioned tutorials, runnable trails, and study videos.'
          : 'Josemalyson Oliveira, Staff Engineer. Radar diário do que leio e seleciono, tutoriais com versão, trilhas executáveis e vídeos de estudo.'
      }>
      <Head>
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'WebSite',
                name: 'Radar de IA · Josemalyson',
                url: 'https://josemalyson.github.io/',
                inLanguage: 'pt-BR',
                author: {'@type': 'Person', name: 'Josemalyson Oliveira'},
              },
              {
                '@type': 'Person',
                name: 'Josemalyson Oliveira',
                jobTitle: 'Staff Engineer',
                url: 'https://josemalyson.github.io/',
                sameAs: [
                  'https://github.com/Josemalyson',
                  'https://x.com/josemalyson',
                  'https://www.youtube.com/@JosemalysonOliveira',
                  'https://br.linkedin.com/in/josemalysonoliveira',
                ],
              },
            ],
          })}
        </script>
      </Head>
      <main>
        <section className={styles.hero} aria-labelledby="hero-title">
          <RadarVivo en={en} />
          <div className={styles.heroText}>
            <MissionBadge>{en ? 'Daily mission · AI Radar' : 'Missão diária · Radar de IA'}</MissionBadge>
            <h1 id="hero-title">{'Radar de IA\u00a0· Josemalyson'}</h1>
            <p className={styles.lead}>
              {en
                ? 'Signals, targets, and combat strength in AI.'
                : 'Sinais, alvos e força de combate em IA.'}
            </p>
            <p className={styles.support}>{text(headline, locale)}</p>
            <p className={styles.support}>
              {en
                ? 'I build and operate corporate systems, and I publish here what I study: a daily Radar of sources I actually read, versioned tutorials, runnable trails, and selected videos. No summary without a source link.'
                : 'Construo e opero sistemas corporativos e publico aqui o que estudo: um Radar diário das fontes que realmente leio, tutoriais com versão, trilhas executáveis e vídeos selecionados. Sem resumo sem link de fonte.'}
            </p>
            <div className={styles.actions}>
              <Link className={styles.primary} to={edicaoDoDia}>
                {en ? "Today's Radar" : 'Radar de hoje'}
              </Link>
              <Link className={styles.textAction} to="/videos/">
                {en ? 'Videos' : 'Vídeos'}
              </Link>
              <Link className={styles.textAction} to="/blog/">
                Blog
              </Link>
              <Link
                className={styles.secondary}
                to="/newsletter/"
                data-umami-event="cta-newsletter"
                data-umami-event-origem="home-hero">
                Newsletter
              </Link>
            </div>
          </div>
        </section>


        <section className={clsx(styles.section, 'reveal-on-scroll')} aria-labelledby="frentes-title" id="frentes">
          <h2 id="frentes-title" className={styles.tituloIcone}><Icon name="sinal" size={24} /> {en ? 'Mission fronts' : 'Frentes da missão'}</h2>
          <div className={styles.frentes}>
            <SectionCard
              icon="radar"
              featured
              to={edicaoDoDia}
              img="/img/radar-card-banner.svg"
              alt={en ? 'Dark pixel art radar sweep with signal dots' : 'Varredura de radar em pixel art escura com sinais'}
              title="Radar"
              description={en ? 'The day edition: priority targets, recon and terrain, with source links.' : 'A edição do dia: alvos prioritários, reconhecimento e terreno, com link para a fonte.'}
              cta={en ? "Open today's Radar" : 'Abrir o Radar de hoje'}
            />
            <SectionCard
              icon="newsletter"
              to="/newsletter/"
              img="/img/newsletter-banner.jpg"
              alt={en ? 'Envelopes leaving the laptop in dark pixel art' : 'Envelopes saindo do laptop em pixel art escura'}
              title="Newsletter"
              description={en ? 'The daily briefing in your inbox every morning. No spam.' : 'O briefing diário no seu e-mail toda manhã. Sem spam.'}
              cta={en ? 'Subscribe free' : 'Assinar grátis'}
            />
            <SectionCard
              icon="videos"
              to="/videos/"
              img="/img/videos-banner.jpg"
              alt={en ? 'Video screen with play button in dark pixel art' : 'Tela de vídeo com botão de play em pixel art escura'}
              title={en ? 'Videos' : 'Vídeos'}
              description={en ? 'Talks and videos the Radar selected as worth your time.' : 'Talks e vídeos que o Radar selecionou como valendo seu tempo.'}
              cta={en ? 'Watch the selection' : 'Ver a seleção'}
            />
            <SectionCard
              icon="trilhas"
              to="/trilhas/"
              img="/img/trilhas-banner.jpg"
              alt={en ? 'Lab trail up a mountain in dark pixel art' : 'Trilha de labs subindo a montanha em pixel art escura'}
              title={en ? 'Trails' : 'Trilhas'}
              description={en ? 'Self-contained labs in study order, progress kept in your browser.' : 'Labs autocontidos na ordem de estudo, progresso guardado no navegador.'}
              cta={en ? 'Start a trail' : 'Começar uma trilha'}
            />
          </div>
        </section>

        <section className={clsx(styles.section, 'reveal-on-scroll')} aria-labelledby="radar-title" id="radar">
          <div className={styles.sectionHead}>
            <h2 id="radar-title" className={styles.tituloIcone}><Icon name="radar" size={24} /> Radar</h2>
            <Link to="/radar/">{en ? 'Radar index' : 'Índice do Radar'}</Link>
          </div>
          <p className={styles.sectionLead}>
            {en
              ? 'Every day I collect what came out in the sources I follow, read it, and record what matters with a priority color and the source link. What is noise is discarded; what stays is on the day page, filterable by priority and theme. Videos worth watching are selected in the same pass.'
              : 'Todo dia coleto o que saiu nas fontes que acompanho, leio e registro o que importa com uma cor de prioridade e o link da fonte. O que é ruído é descartado; o que fica está na página do dia, filtrável por prioridade e tema. Os vídeos que valem o tempo são selecionados na mesma passada.'}
          </p>
          <SignalLegend en={en} />
          <p className={styles.links}>
            <Link to="/radar/">{en ? "Open today's Radar" : 'Abrir o Radar de hoje'}</Link>
            <Link to="/videos/">
              {en ? 'Videos selected by the Radar' : 'Vídeos selecionados pelo Radar'}
            </Link>
          </p>
        </section>

        <section className={clsx(styles.section, 'reveal-on-scroll')} aria-labelledby="areas-title" id="estudo">
          <h2 id="areas-title" className={styles.tituloIcone}><Icon name="reconhecimento" size={24} /> {en ? 'What I study and use' : 'O que eu estudo e uso'}</h2>
          <div className={styles.grid3}>
            {areas.map((area) => (
              <article key={text(area.title, 'pt-BR')} className={styles.card}>
                <h3>{text(area.title, locale)}</h3>
                <p>{text(area.body, locale)}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={clsx(styles.section, 'reveal-on-scroll')} aria-labelledby="tutorials-title" id="tutoriais">
          <h2 id="tutorials-title" className={styles.tituloIcone}>
            <Icon name="blog" size={24} />{' '}
            {en ? 'Playbook, pocket guides, and articles' : 'Playbook, guias de bolso e artigos'}
          </h2>
          <div className={styles.stack}>
            {tutorials.map((item) => {
              const internal = item.href.startsWith('/');
              const title = text(item.title, locale);
              return (
                <article key={item.id} className={styles.card}>
                  <div className={styles.meta}>
                    {item.version ? (
                      <span>
                        {en ? 'Version' : 'Versão'} {item.version}
                      </span>
                    ) : (
                      <span>{en ? 'Article' : 'Artigo'}</span>
                    )}
                    <time dateTime={item.date}>{formatDate(item.date, locale)}</time>
                  </div>
                  <h3>
                    {internal ? (
                      <Link to={item.href}>{title}</Link>
                    ) : (
                      <External href={item.href}>{title}</External>
                    )}
                  </h3>
                  <p>{text(item.summary, locale)}</p>
                  <p className={styles.links}>
                    {internal ? (
                      <Link to={item.href}>{en ? 'Read' : 'Ler'}</Link>
                    ) : (
                      <External href={item.href}>{en ? 'Open site' : 'Abrir site'}</External>
                    )}
                    {item.repo ? (
                      <External href={item.repo}>
                        {item.repoLabel
                          ? text(item.repoLabel, locale)
                          : en
                            ? 'Repository'
                            : 'Repositório'}
                      </External>
                    ) : null}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="trails-title">
          <div className={styles.sectionHead}>
            <h2 id="trails-title" className={styles.tituloIcone}><Icon name="trilhas" size={24} /> {en ? 'Learning trails' : 'Trilhas'}</h2>
            <Link to="/trilhas/">{en ? 'All trails' : 'Todas as trilhas'}</Link>
          </div>
          <p className={styles.sectionLead}>
            {en
              ? `${trailCount} self-contained labs, grouped by theme, in study order. Each lab runs in the browser and keeps progress locally.`
              : `${trailCount} labs autocontidos, agrupados por tema, na ordem de estudo. Cada lab roda no navegador e guarda o progresso localmente.`}
          </p>
          <div className={styles.grid3}>
            {trailThemes.map((theme) => (
              <article key={theme.id} className={styles.card}>
                <div className={styles.meta}>
                  <span>
                    {theme.trails.length} {en ? 'labs' : 'trilhas'}
                  </span>
                </div>
                <h3>
                  <a href={`${en ? '/en' : ''}/trilhas/#${theme.id}`}>{text(theme.title, locale)}</a>
                </h3>
                <p>{text(theme.summary, locale)}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="oss-title" id="opensource">
          <h2 id="oss-title" className={styles.tituloIcone}><Icon name="guias" size={24} /> Open source</h2>
          <div className={styles.grid3}>
            {publicProjects.map((project) => (
              <article key={project.name} className={styles.card}>
                <div className={styles.meta}>
                  <span>GitHub</span>
                  {project.version ? <span>{project.version}</span> : null}
                </div>
                <h3>
                  <External href={project.href}>{project.name}</External>
                </h3>
                <p>{text(project.why, locale)}</p>
              </article>
            ))}
            <article className={styles.card}>
              <div className={styles.meta}>
                <span>GitHub</span>
              </div>
              <h3>
                <External href="https://github.com/Josemalyson">
                  {en ? 'All repositories' : 'Todos os repositórios'}
                </External>
              </h3>
              <p>
                {en
                  ? 'The rest of the public work lives on GitHub, with the code and the history.'
                  : 'O restante do trabalho público está no GitHub, com código e histórico.'}
              </p>
            </article>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="method-title" id="metodo">
          <h2 id="method-title" className={styles.tituloIcone}><Icon name="alvo" size={24} /> {en ? 'How I study' : 'Como eu estudo'}</h2>
          <ol className={styles.steps}>
            {methodSteps.map((step, index) => (
              <li key={text(step.title, 'pt-BR')}>
                <span className={styles.stepIndex} aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3>{text(step.title, locale)}</h3>
                  <p>{text(step.body, locale)}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className={clsx(styles.card, styles.note)}>{text(methodNote, locale)}</p>
        </section>

        <section className={styles.section} aria-label={en ? 'Newsletter' : 'Newsletter'}>
          <CtaNewsletter origem="home-cta" en={en} />
        </section>

        <section className={styles.section} aria-labelledby="follow-title" id="acompanhe">
          <h2 id="follow-title" className={styles.tituloIcone}><Icon name="sinal" size={24} /> {en ? 'Follow' : 'Acompanhe'}</h2>
          <div className={styles.card}>
            <p>
              {en
                ? 'The Radar is published here first. Study notes also go out on LinkedIn, GitHub, and X.'
                : 'O Radar sai aqui primeiro. Notas de estudo também saem no LinkedIn, no GitHub e no X.'}
            </p>
            <p className={styles.links}>
              <Link to="/radar/">{en ? "Today's Radar" : 'Radar de hoje'}</Link>
              <Link
                to="/newsletter/"
                data-umami-event="cta-newsletter"
                data-umami-event-origem="home-acompanhe">
                Newsletter
              </Link>
              <Link
                to="/apoiar/"
                data-umami-event="cta-apoiar"
                data-umami-event-origem="home-acompanhe">
                {en ? 'Buy me a coffee' : 'Pagar um café'}
              </Link>
              <External href="https://br.linkedin.com/in/josemalysonoliveira">LinkedIn</External>
              <External href="https://github.com/Josemalyson">GitHub</External>
              <External href="https://x.com/josemalyson">X</External>
            </p>
          </div>
        </section>
      </main>
    </Layout>
  );
}
