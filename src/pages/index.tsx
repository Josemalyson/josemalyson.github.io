import React, {type ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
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

/** Legenda das cores do Radar: cor + texto, nunca só cor. */
const radarCores = [
  {
    classe: 'alta',
    nome: {'pt-BR': 'Vermelho — prioridade alta', en: 'Red — high priority'},
    uso: {
      'pt-BR': 'Ler ou agir hoje. Mudança que afeta decisão, segurança ou o que estou construindo.',
      en: 'Read or act today. A change that affects a decision, security, or what I am building.',
    },
  },
  {
    classe: 'media',
    nome: {'pt-BR': 'Amarelo — prioridade média', en: 'Yellow — medium priority'},
    uso: {
      'pt-BR': 'Acompanhar. Relevante para os temas que estudo, sem urgência de hoje.',
      en: 'Keep an eye on it. Relevant to the topics I study, with no urgency today.',
    },
  },
  {
    classe: 'baixa',
    nome: {'pt-BR': 'Verde — registro', en: 'Green — for the record'},
    uso: {
      'pt-BR': 'Contexto guardado. Entra na nota do dia para consulta, não pede ação.',
      en: 'Stored context. It goes into the daily note for reference and asks for no action.',
    },
  },
  {
    classe: 'nenhuma',
    nome: {'pt-BR': 'Sem cor — sem classificação', en: 'No color — unclassified'},
    uso: {
      'pt-BR': 'Coletado e registrado, ainda sem juízo de prioridade.',
      en: 'Collected and recorded, with no priority judgment yet.',
    },
  },
] as const;

export default function Home(): ReactNode {
  const {i18n} = useDocusaurusContext();
  const locale = i18n.currentLocale;
  const en = locale === 'en';
  // projetos públicos exibidos aqui (lista curta, sem inventário completo)
  const publicProjects = projects.filter((p) => p.name === 'custom-skills');

  return (
    <Layout
      title={en ? 'Radar, tutorials, trails, and videos' : 'Radar, tutoriais, trilhas e vídeos'}
      description={
        en
          ? 'Josemalyson Oliveira, Staff Engineer. Daily Radar of what I read and select, versioned tutorials, runnable trails, and study videos.'
          : 'Josemalyson Oliveira, Staff Engineer. Radar diário do que leio e seleciono, tutoriais com versão, trilhas executáveis e vídeos de estudo.'
      }>
      <main>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroText}>
            <p className={styles.eyebrow}>
              {en ? 'Staff Engineer · Brazil' : 'Staff Engineer · Brasil'}
            </p>
            <h1 id="hero-title">Josemalyson Oliveira</h1>
            <p className={styles.lead}>{text(headline, locale)}</p>
            <p className={styles.support}>
              {en
                ? 'I build and operate corporate systems, and I publish here what I study: a daily Radar of sources I actually read, versioned tutorials, runnable trails, and selected videos. No summary without a source link.'
                : 'Construo e opero sistemas corporativos e publico aqui o que estudo: um Radar diário das fontes que realmente leio, tutoriais com versão, trilhas executáveis e vídeos selecionados. Sem resumo sem link de fonte.'}
            </p>
            <div className={styles.actions}>
              <Link className={styles.primary} to="/radar/">
                {en ? "Today's Radar" : 'Radar de hoje'}
              </Link>
              <Link className={styles.secondary} to="/videos/">
                {en ? 'Videos' : 'Vídeos'}
              </Link>
              <Link className={styles.secondary} to="/blog/">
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
          <figure className={styles.heroFigure}>
            <img
              className={styles.heroAvatar}
              src="/img/avatar-pixel.svg"
              alt={
                en
                  ? 'Josemalyson in pixel art working on a laptop'
                  : 'Josemalyson em pixel art trabalhando no laptop'
              }
              width={480}
              height={480}
              decoding="async"
            />
            <figcaption className={styles.heroCaption}>
              {en ? 'Pixel art avatar' : 'Avatar em pixel art'}
            </figcaption>
          </figure>
        </section>

        <section className={styles.section} aria-labelledby="radar-title" id="radar">
          <div className={styles.sectionHead}>
            <h2 id="radar-title">Radar</h2>
            <Link to="/radar/">{en ? 'Radar index' : 'Índice do Radar'}</Link>
          </div>
          <p className={styles.sectionLead}>
            {en
              ? 'Every day I collect what came out in the sources I follow, read it, and record what matters with a priority color and the source link. What is noise is discarded; what stays is on the day page, filterable by priority and theme. Videos worth watching are selected in the same pass.'
              : 'Todo dia coleto o que saiu nas fontes que acompanho, leio e registro o que importa com uma cor de prioridade e o link da fonte. O que é ruído é descartado; o que fica está na página do dia, filtrável por prioridade e tema. Os vídeos que valem o tempo são selecionados na mesma passada.'}
          </p>
          <div className={styles.grid2}>
            {radarCores.map((cor) => (
              <article
                key={cor.classe}
                className={clsx(styles.card, styles.radarCard, styles[`radar_${cor.classe}`])}>
                <h3>
                  <span
                    className={clsx(styles.radarDot, styles[`dot_${cor.classe}`])}
                    aria-hidden="true"
                  />
                  {text(cor.nome, locale)}
                </h3>
                <p>{text(cor.uso, locale)}</p>
              </article>
            ))}
          </div>
          <p className={styles.links}>
            <Link to="/radar/">{en ? "Open today's Radar" : 'Abrir o Radar de hoje'}</Link>
            <Link to="/videos/">
              {en ? 'Videos selected by the Radar' : 'Vídeos selecionados pelo Radar'}
            </Link>
          </p>
        </section>

        <section className={styles.section} aria-labelledby="areas-title" id="estudo">
          <h2 id="areas-title">{en ? 'What I study and use' : 'O que eu estudo e uso'}</h2>
          <div className={styles.grid3}>
            {areas.map((area) => (
              <article key={text(area.title, 'pt-BR')} className={styles.card}>
                <h3>{text(area.title, locale)}</h3>
                <p>{text(area.body, locale)}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="tutorials-title" id="tutoriais">
          <h2 id="tutorials-title">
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
            <h2 id="trails-title">{en ? 'Learning trails' : 'Trilhas'}</h2>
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
          <h2 id="oss-title">Open source</h2>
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
          <h2 id="method-title">{en ? 'How I study' : 'Como eu estudo'}</h2>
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

        <section className={styles.section} aria-labelledby="follow-title" id="acompanhe">
          <h2 id="follow-title">{en ? 'Follow' : 'Acompanhe'}</h2>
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
