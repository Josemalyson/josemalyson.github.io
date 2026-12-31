import React, {useEffect, useRef, type ReactNode} from 'react';
import {criarCoalescedor, percentualLeitura} from './logica.mjs';
import styles from './styles.module.css';

/**
 * Barra de progresso de leitura no topo de TODAS as paginas (PT e EN),
 * montada pelo Root do tema. Mostra quanto da pagina ja foi lido e
 * quanto falta — util nas edicoes longas do Radar e nos guias.
 * Scroll passivo + coalesce por quadro: no maximo 1 leitura de layout
 * por frame, sem travar a rolagem no celular.
 */
export default function ProgressoLeitura(): ReactNode {
  const barraRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const barra = barraRef.current;
    if (!barra) return undefined;
    const atualizar = () => {
      const pct = percentualLeitura(
        window.scrollY,
        document.documentElement.scrollHeight,
        window.innerHeight,
      );
      barra.style.transform = `scaleX(${pct / 100})`;
      barra.setAttribute('aria-valuenow', String(pct));
      barra.classList.toggle(styles.oculta, pct <= 0);
    };
    const pedir = criarCoalescedor(
      (cb) => window.requestAnimationFrame(cb),
      atualizar,
    );
    atualizar();
    window.addEventListener('scroll', pedir, {passive: true});
    window.addEventListener('resize', pedir, {passive: true});
    return () => {
      window.removeEventListener('scroll', pedir);
      window.removeEventListener('resize', pedir);
    };
  }, []);

  return (
    <div
      ref={barraRef}
      className={`${styles.barra} ${styles.oculta}`}
      role="progressbar"
      aria-label="Progresso de leitura / Reading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
    />
  );
}
