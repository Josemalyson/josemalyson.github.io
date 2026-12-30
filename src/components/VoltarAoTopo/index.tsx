import React, {useEffect, useState, type ReactNode} from 'react';
import {useLocation} from '@docusaurus/router';
import {Icon} from '@site/src/components/identidade/icons';
import styles from './styles.module.css';

/**
 * Voltar ao topo customizado (2026-12-30): console radar, presente
 * em todas as páginas via Root (PT e EN). Aparece ao rolar, some
 * no topo; respeita prefers-reduced-motion na rolagem.
 */
export default function VoltarAoTopo(): ReactNode {
  const [visivel, setVisivel] = useState(false);
  const {pathname} = useLocation();
  const rotulo = pathname.startsWith('/en/')
    ? 'Back to top'
    : 'Voltar ao topo';

  useEffect(() => {
    const aoRolar = () => setVisivel(window.scrollY > 400);
    aoRolar();
    window.addEventListener('scroll', aoRolar, {passive: true});
    return () => window.removeEventListener('scroll', aoRolar);
  }, [pathname]);

  if (!visivel) {
    return null;
  }

  return (
    <button
      type="button"
      className={styles.botao}
      aria-label={rotulo}
      title={rotulo}
      onClick={() => {
        const reduzido = window.matchMedia(
          '(prefers-reduced-motion: reduce)',
        ).matches;
        window.scrollTo({top: 0, behavior: reduzido ? 'auto' : 'smooth'});
      }}>
      <Icon name="topo" size={22} />
    </button>
  );
}
