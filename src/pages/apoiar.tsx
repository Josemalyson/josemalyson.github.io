import React, {useState} from 'react';
import Layout from '@theme/Layout';
import {CtaNewsletter, Icon, MissionBadge} from '@site/src/components/identidade';
import styles from './apoiar.module.css';

const CHAVE = '5209b921-da8f-4dde-bd31-9a9586a894cd';

export default function Apoiar(): React.ReactElement {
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
    <Layout title="Apoiar" description="Apoie o Radar de IA · Josemalyson via Pix ou Ko-fi.">
      <main className={`container margin-vert--lg ${styles.main}`}>
        <p>
          <MissionBadge>Apoio · mantenha o Radar no ar</MissionBadge>
        </p>
        <h1 className="titulo-pagina"><Icon name="cafe" size={30} /> Apoiar o Radar de IA</h1>
        <p>
          O Radar roda movido a curiosidade, código e café. Se ele já te
          economizou tempo ou te mostrou algo que você não teria visto, que
          tal pagar um cafezinho para a iniciativa? Sem compromisso e sem
          valor sugerido: o apoio é só um jeito de dizer “continua, que está
          valendo a pena”.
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
            aria-label="Avatar de Josemalyson digitando e tomando café"
          />
        </p>
        <p>
          <img className={styles.qr} src="/img/pix-qr.svg" alt="QR Code Pix" width={240} height={240} />
        </p>
        <p>Chave Pix (aleatória):</p>
        <p>
          <code className={styles.chave}>{CHAVE}</code>
        </p>
        <button className={styles.copiar} onClick={copiar} aria-live="polite">
          {copiado ? 'Chave copiada' : 'Copiar chave Pix'}
        </button>
        <h2>Fora do Brasil: Ko-fi</h2>
        <p>
          Prefere apoiar de fora? A página{' '}
          <a href="https://ko-fi.com/josemalyson">ko-fi.com/josemalyson</a>{' '}
          é o cantinho do café internacional: passe lá, deixe seu apoio à
          iniciativa e ajude o Radar a continuar no ar, um cafezinho de cada
          vez.
        </p>
        <CtaNewsletter origem="apoiar" />
      </main>
    </Layout>
  );
}
