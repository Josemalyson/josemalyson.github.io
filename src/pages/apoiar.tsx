import React, {useState} from 'react';
import Layout from '@theme/Layout';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {CtaNewsletter, Icon, MissionBadge} from '@site/src/components/identidade';
import styles from './apoiar.module.css';

const CHAVE = '5209b921-da8f-4dde-bd31-9a9586a894cd';

export default function Apoiar(): React.ReactElement {
  const {i18n} = useDocusaurusContext();
  const en = i18n.currentLocale === 'en';
  const [copiado, setCopiado] = useState(false);
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(CHAVE);
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  };
  return (
    <Layout
      title={en ? 'Support' : 'Apoiar'}
      description={
        en
          ? 'Support the AI Radar by Josemalyson via Ko-fi or Pix.'
          : 'Apoie o Radar de IA · Josemalyson via Pix ou Ko-fi.'
      }>
      <main className={`container margin-vert--lg ${styles.main}`}>
        <p className={styles.badgeRow}>
          <MissionBadge>{en ? 'Support · keep the Radar running' : 'Apoio · mantenha o Radar no ar'}</MissionBadge>
        </p>
        <h1 className="titulo-pagina"><Icon name="cafe" size={30} /> {en ? 'Support the AI Radar' : 'Apoiar o Radar de IA'}</h1>
        <p>
          {en
            ? 'The Radar runs on curiosity, code, and coffee. If it has saved you time or shown you something you would not have seen, consider buying the project a coffee. No commitment and no suggested amount: support is just a way of saying "keep going, it is worth it".'
            : 'O Radar roda movido a curiosidade, código e café. Se ele já te economizou tempo ou te mostrou algo que você não teria visto, que tal pagar um cafezinho para a iniciativa? Sem compromisso e sem valor sugerido: o apoio é só um jeito de dizer “continua, que está valendo a pena”.'}
        </p>
        <p>
          <video
            src="/img/avatar-cafe.mp4"
            poster="/img/avatar-pixel.svg"
            width={640}
            height={360}
            autoPlay
            muted
            loop
            playsInline
            className={styles.video}
            aria-label={en ? 'Avatar of Josemalyson typing and drinking coffee' : 'Avatar de Josemalyson digitando e tomando café'}
          />
        </p>
        <h2>{en ? 'Outside Brazil: Ko-fi' : 'Fora do Brasil: Ko-fi'}</h2>
        <p>
          {en ? (
            <>
              Supporting from outside Brazil? The page{' '}
              <a href="https://ko-fi.com/josemalyson">ko-fi.com/josemalyson</a>{' '}
              is the international coffee corner: stop by, leave your support,
              and help keep the Radar running, one coffee at a time.
            </>
          ) : (
            <>
              Prefere apoiar de fora? A página{' '}
              <a href="https://ko-fi.com/josemalyson">ko-fi.com/josemalyson</a>{' '}
              é o cantinho do café internacional: passe lá, deixe seu apoio à
              iniciativa e ajude o Radar a continuar no ar, um cafezinho de cada
              vez.
            </>
          )}
        </p>
        <h2>{en ? 'In Brazil: Pix' : 'No Brasil: Pix'}</h2>
        <p>
          <img className={styles.qr} src="/img/pix-qr.svg" alt={en ? 'Pix QR code' : 'QR Code Pix'} width={240} height={240} />
        </p>
        <p className={styles.chaveLabel}>{en ? 'Pix key (random):' : 'Chave Pix (aleatória):'}</p>
        <p>
          <code className={styles.chave}>{CHAVE}</code>
        </p>
        <button className={styles.copiar} onClick={copiar} aria-live="polite">
          {copiado
            ? en ? 'Key copied' : 'Chave copiada'
            : en ? 'Copy Pix key' : 'Copiar chave Pix'}
        </button>
        <CtaNewsletter origem="apoiar" en={en} />
      </main>
    </Layout>
  );
}
