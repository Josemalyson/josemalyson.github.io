import React from 'react';
import Layout from '@theme/Layout';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {Icon, MissionBadge, SectionBanner, SignalLegend} from '@site/src/components/identidade';
import styles from './newsletter.module.css';

export default function Newsletter(): React.ReactElement {
  const {i18n} = useDocusaurusContext();
  const en = i18n.currentLocale === 'en';
  return (
    <Layout
      title={en ? 'Newsletter — AI Radar' : 'Newsletter — Radar de IA'}
      description={
        en
          ? 'Get Josemalyson\'s AI Radar by email, every day. The briefing is published in Portuguese.'
          : 'Receba o Radar de IA de Josemalyson por e-mail, todo dia.'
      }>
      <main className={`container margin-vert--lg ${styles.main}`}>
        <SectionBanner
          src="/img/newsletter-banner.jpg"
          alt={
            en
              ? 'Josemalyson in dark pixel art drinking coffee at the laptop, envelopes leaving the screen'
              : 'Josemalyson em pixel art escura tomando café no laptop, envelopes saindo da tela'
          }
          eager
        />
        <p className={styles.badgeRow}>
          <MissionBadge>{en ? 'Free newsletter · daily briefing' : 'Newsletter grátis · briefing diário'}</MissionBadge>
        </p>
        <h1 className="titulo-pagina"><Icon name="newsletter" size={30} /> Radar de IA · Josemalyson</h1>
        <p>
          {en
            ? 'Every day, the AI and agents Radar highlights in your inbox: what matters, with a link to the original source, and the full map of the day here on the site. The briefing is published in Portuguese. No spam; unsubscribe in one click.'
            : 'Todo dia, os destaques do Radar de IA e agentes no seu e-mail: o que importa, com link para a fonte original, e o mapa completo do dia aqui no site. Sem spam; descadastro em um clique.'}
        </p>
        <SignalLegend compact en={en} />
        <form
          className={styles.form}
          action="https://buttondown.com/api/emails/embed-subscribe/josemalyson"
          method="post"
          target="_blank">
          <label className={styles.label} htmlFor="newsletter-email">{en ? 'Your email' : 'Seu e-mail'}</label>
          <div className={styles.row}>
            <input
              className={styles.input}
              id="newsletter-email"
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              aria-describedby="newsletter-hint"
              required
              placeholder={en ? 'you@example.com' : 'voce@exemplo.com'}
            />
            <button className={styles.submit} type="submit">
              {en ? 'Subscribe free' : 'Assinar grátis'}
            </button>
          </div>
        </form>
        <p className={styles.hint} id="newsletter-hint">
          {en ? (
            <>
              You confirm the subscription through the email that arrives next
              (double opt-in). Archive and newsletter page:{' '}
              <a href="https://buttondown.com/josemalyson">buttondown.com/josemalyson</a>.
            </>
          ) : (
            <>
              Você confirma a inscrição pelo e-mail que chega em seguida
              (double opt-in). Arquivo e página da newsletter:{' '}
              <a href="https://buttondown.com/josemalyson">buttondown.com/josemalyson</a>.
            </>
          )}
        </p>
      </main>
    </Layout>
  );
}
