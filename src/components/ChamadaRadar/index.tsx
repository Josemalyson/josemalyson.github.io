import React, {type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {MissionBadge} from '@site/src/components/identidade';
import styles from './styles.module.css';

/**
 * ChamadaRadar — CTA discreto de newsletter + apoio ao fim da leitura.
 * Eventos Umami via data-umami-event (sem cookies); links internos sem
 * UTM para não duplicar pageview — a origem vai no evento.
 */
export default function ChamadaRadar({
  origem,
  en = false,
}: {
  origem: string;
  en?: boolean;
}): ReactNode {
  return (
    <aside className={styles.chamada} aria-label={en ? 'Follow the Radar' : 'Acompanhe o Radar'}>
      <p>
        <MissionBadge>{en ? 'Daily briefing' : 'Briefing diário'}</MissionBadge>
      </p>
      <p className={styles.texto}>
        {en
          ? 'Get this Radar by email every morning, free. If it saves you time, a coffee keeps it running.'
          : 'Receba este Radar por e-mail toda manhã, de graça. Se ele te poupa tempo, um café mantém o projeto no ar.'}
      </p>
      <p className={styles.acoes}>
        <Link
          className={styles.primaria}
          to="/newsletter/"
          data-umami-event="cta-newsletter"
          data-umami-event-origem={origem}>
          {en ? 'Subscribe free' : 'Assinar grátis'}
        </Link>
        <Link
          className={styles.secundaria}
          to="/apoiar/"
          data-umami-event="cta-apoiar"
          data-umami-event-origem={origem}>
          {en ? 'Buy me a coffee' : 'Pagar um café'}
        </Link>
        <a
          className={styles.rss}
          href="/radar/rss.xml"
          data-umami-event="cta-rss-radar"
          data-umami-event-origem={origem}>
          RSS
        </a>
      </p>
    </aside>
  );
}
