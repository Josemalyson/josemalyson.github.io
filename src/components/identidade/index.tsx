import React, {type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import styles from './styles.module.css';
import {Icon, type IconName} from './icons';

export {Icon, type IconName};

/**
 * Identidade Radar de IA · Josemalyson (aprovada em 2026-12-27):
 * pixel art escura, grafite/preto, luz quente, avatar sério, selo
 * branco em pílula, título grande branco, texto cinza, filete
 * vermelho de sinal. Conceito: o Radar é o core — encontra alvos e
 * pontos vulneráveis e dá força de combate. Linguagem de missão com
 * sobriedade; cor nunca é o único sinal (sempre há rótulo).
 */

export function MissionBadge({children}: {children: ReactNode}): ReactNode {
  return <span className={styles.badge}>{children}</span>;
}


/** Variantes WebP/AVIF geradas no build (scripts/gerar_imagens_otimizadas.mjs). */
export function fontesOtimizadas(src: string): {avif: string; webp: string} | null {
  const nome = src.split('/').pop()?.replace(/\.(jpg|jpeg|png|svg)$/, '');
  if (!nome || !/banner$/.test(nome)) return null;
  const larguras = [480, 800, 1200, 1600];
  const montar = (ext: string) =>
    larguras.map((l) => `/img/otimizado/${nome}-${l}.${ext} ${l}w`).join(', ');
  return {avif: montar('avif'), webp: montar('webp')};
}

export function SectionBanner({
  src,
  alt,
  eager = false,
}: {
  src: string;
  alt: string;
  eager?: boolean;
}): ReactNode {
  const fontes = fontesOtimizadas(src);
  return (
    <picture>
      {fontes ? <source type="image/avif" srcSet={fontes.avif} sizes="(max-width: 996px) 100vw, 76rem" /> : null}
      {fontes ? <source type="image/webp" srcSet={fontes.webp} sizes="(max-width: 996px) 100vw, 76rem" /> : null}
      <img
        className={styles.banner}
        src={src}
        alt={alt}
        width={1600}
        height={640}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : 'auto'}
        sizes="(max-width: 996px) 100vw, 76rem"
        decoding="async"
      />
    </picture>
  );
}

const sinais = [
  {
    classe: 'alta',
    icone: 'alvo' as IconName, cor: 'var(--signal-red)',
    nome: {'pt-BR': 'Alvo prioritário', en: 'Priority target'},
    uso: {
      'pt-BR': 'Aplicar agora: muda decisão, segurança ou o que você está construindo.',
      en: 'Apply now: it changes a decision, security, or what you are building.',
    },
  },
  {
    classe: 'media',
    icone: 'reconhecimento' as IconName, cor: 'var(--signal-yellow)',
    nome: {'pt-BR': 'Reconhecimento', en: 'Recon'},
    uso: {
      'pt-BR': 'Estudar em seguida: relevante para os temas acompanhados, sem urgência de hoje.',
      en: 'Study next: relevant to the tracked topics, with no urgency today.',
    },
  },
  {
    classe: 'baixa',
    icone: 'terreno' as IconName, cor: 'var(--radar-green)',
    nome: {'pt-BR': 'Terreno', en: 'Terrain'},
    uso: {
      'pt-BR': 'Contexto guardado para consulta; não pede ação.',
      en: 'Stored context for reference; it asks for no action.',
    },
  },
] as const;

export function SignalLegend({
  en = false,
  compact = false,
}: {
  en?: boolean;
  compact?: boolean;
}): ReactNode {
  const locale = en ? 'en' : 'pt-BR';
  if (compact) {
    return (
      <p className={styles.legendaCompacta}>
        {sinais.map((s) => (
          <span key={s.classe} style={{color: s.cor}}>
            <Icon name={s.icone} size={16} />
            <span style={{color: 'var(--muted)'}}>{s.nome[locale]}</span>
          </span>
        ))}
      </p>
    );
  }
  return (
    <div className={styles.legenda}>
      {sinais.map((s) => (
        <article key={s.classe} className={`${styles.sinal} ${styles[`sinal_${s.classe}`]}`}>
          <h3 className={styles.sinalTitulo}>
            <span style={{color: s.cor, display: 'inline-flex'}}>
              <Icon name={s.icone} size={22} />
            </span>{' '}
            {s.nome[locale]}
          </h3>
          <p>{s.uso[locale]}</p>
        </article>
      ))}
    </div>
  );
}

export function SectionCard({
  to,
  img,
  alt,
  title,
  description,
  cta,
  featured = false,
  icon,
}: {
  to: string;
  img: string;
  alt: string;
  title: string;
  description: string;
  cta: string;
  featured?: boolean;
  icon?: IconName;
}): ReactNode {
  return (
    <article className={`${styles.sectionCard} ${featured ? styles.sectionCardFeatured : ''}`}>
      <Link to={to} className={styles.sectionCardImg} aria-hidden="true" tabIndex={-1}>
        {(() => { const f = fontesOtimizadas(img); return (
          <picture>
            {f ? <source type="image/avif" srcSet={f.avif} sizes="(max-width: 996px) 100vw, 26rem" /> : null}
            {f ? <source type="image/webp" srcSet={f.webp} sizes="(max-width: 996px) 100vw, 26rem" /> : null}
            <img src={img} alt={alt} width={1600} height={640} loading="lazy" decoding="async" sizes="(max-width: 996px) 100vw, 26rem" />
          </picture>
        ); })()}
      </Link>
      <div className={styles.sectionCardBody}>
        <h3 className={styles.sectionCardTitulo}>
          {icon ? <Icon name={icon} size={22} className={styles.sectionCardIcone} /> : null}
          <Link to={to}>{title}</Link>
        </h3>
        <p>{description}</p>
        <p className={styles.sectionCardCta}>
          <Link to={to}>{cta}</Link>
        </p>
      </div>
    </article>
  );
}

export function CtaNewsletter({
  origem,
  en = false,
}: {
  origem: string;
  en?: boolean;
}): ReactNode {
  return (
    <aside className={styles.cta} aria-label={en ? 'Radar newsletter' : 'Newsletter do Radar'}>
      <MissionBadge>{en ? 'Free newsletter' : 'Newsletter grátis'}</MissionBadge>
      <h2 className={styles.ctaTitulo}><Icon name="newsletter" size={24} /> {en ? 'Get the daily briefing by email' : 'Receba o briefing diário por e-mail'}</h2>
      <p>
        {en
          ? 'The priority targets of the day, with source links, every morning. No spam; unsubscribe in one click.'
          : 'Os alvos prioritários do dia, com link para a fonte, toda manhã. Sem spam; descadastro em um clique.'}
      </p>
      <p className={styles.ctaAcoes}>
        <Link
          className={styles.botaoPrimario}
          to="/newsletter/"
          data-umami-event="cta-newsletter"
          data-umami-event-origem={origem}>
          {en ? 'Subscribe free' : 'Assinar grátis'}
        </Link>
      </p>
    </aside>
  );
}

export function CtaApoio({origem, en = false}: {origem: string; en?: boolean}): ReactNode {
  return (
    <aside className={styles.cta} aria-label={en ? 'Support the Radar' : 'Apoie o Radar'}>
      <MissionBadge>{en ? 'Support' : 'Apoio'}</MissionBadge>
      <h2 className={styles.ctaTitulo}><Icon name="cafe" size={24} /> {en ? 'Keep the Radar running' : 'Mantenha o Radar no ar'}</h2>
      <p>
        {en
          ? 'If the Radar saves you time, a coffee keeps the mission going.'
          : 'Se o Radar te poupa tempo, um cafezinho mantém a missão no ar.'}
      </p>
      <p className={styles.ctaAcoes}>
        <Link
          className={styles.botaoSecundario}
          to="/apoiar/"
          data-umami-event="cta-apoiar"
          data-umami-event-origem={origem}>
          {en ? 'Buy me a coffee' : 'Pagar um café'}
        </Link>
      </p>
    </aside>
  );
}
