import React from 'react';
import Layout from '@theme/Layout';
import {Icon, MissionBadge, SectionBanner, SignalLegend} from '@site/src/components/identidade';
import styles from './newsletter.module.css';

export default function Newsletter(): React.ReactElement {
  return (
    <Layout
      title="Newsletter — Radar de IA"
      description="Receba o Radar de IA de Josemalyson por e-mail, todo dia.">
      <main className={`container margin-vert--lg ${styles.main}`}>
        <SectionBanner
          src="/img/newsletter-banner.jpg"
          alt="Josemalyson em pixel art escura tomando café no laptop, envelopes saindo da tela"
          eager
        />
        <p className={styles.badgeRow}>
          <MissionBadge>Newsletter grátis · briefing diário</MissionBadge>
        </p>
        <h1 className="titulo-pagina"><Icon name="newsletter" size={30} /> Radar de IA · Josemalyson</h1>
        <p>
          Todo dia, os destaques do Radar de IA e agentes no seu e-mail:
          o que importa, com link para a fonte original, e o mapa completo
          do dia aqui no site. Sem spam; descadastro em um clique.
        </p>
        <SignalLegend compact />
        <form
          className={styles.form}
          action="https://buttondown.com/api/emails/embed-subscribe/josemalyson"
          method="post"
          target="_blank">
          <label className={styles.label} htmlFor="newsletter-email">Seu e-mail</label>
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
              placeholder="voce@exemplo.com"
            />
            <button className={styles.submit} type="submit">
              Assinar grátis
            </button>
          </div>
        </form>
        <p className={styles.hint} id="newsletter-hint">
          Você confirma a inscrição pelo e-mail que chega em seguida
          (double opt-in). Arquivo e página da newsletter:{' '}
          <a href="https://buttondown.com/josemalyson">buttondown.com/josemalyson</a>.
        </p>
      </main>
    </Layout>
  );
}
