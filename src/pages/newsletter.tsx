import React from 'react';
import Layout from '@theme/Layout';
import {MissionBadge, SectionBanner, SignalLegend} from '@site/src/components/identidade';

export default function Newsletter(): React.ReactElement {
  return (
    <Layout
      title="Newsletter — Radar de IA"
      description="Receba o Radar de IA de Josemalyson por e-mail, todo dia.">
      <main className="container margin-vert--lg" style={{maxWidth: 640}}>
        <SectionBanner
          src="/img/newsletter-banner.jpg"
          alt="Josemalyson em pixel art escura tomando café no laptop, envelopes saindo da tela"
          eager
        />
        <p style={{marginTop: '1.25rem'}}>
          <MissionBadge>Newsletter grátis · briefing diário</MissionBadge>
        </p>
        <h1>Radar de IA · Josemalyson</h1>
        <p>
          Todo dia, os destaques do Radar de IA e agentes no seu e-mail:
          o que importa, com link para a fonte original, e o mapa completo
          do dia aqui no site. Sem spam; descadastro em um clique.
        </p>
        <SignalLegend compact />
        <form
          action="https://buttondown.com/api/emails/embed-subscribe/josemalyson"
          method="post"
          target="_blank">
          <label htmlFor="newsletter-email">Seu e-mail</label>
          <p>
            <input
              id="newsletter-email"
              type="email"
              name="email"
              required
              placeholder="voce@exemplo.com"
              style={{minHeight: 44, padding: '0 12px', width: '100%', maxWidth: 420}}
            />
          </p>
          <button className="button button--primary" type="submit">
            Assinar grátis
          </button>
        </form>
        <p>
          Você confirma a inscrição pelo e-mail que chega em seguida
          (double opt-in). Arquivo e página da newsletter:{' '}
          <a href="https://buttondown.com/josemalyson">buttondown.com/josemalyson</a>.
        </p>
      </main>
    </Layout>
  );
}
