import React, {useEffect, useState, type ReactNode} from 'react';
import {normalizarTamanho, passoTamanho} from './logica.mjs';
import styles from './styles.module.css';

const CHAVE = 'radar-tamanho-texto-v1';

/**
 * "Tamanho do texto" em TODAS as paginas (PT e EN), montado pelo Root
 * do tema, acima do marcador de salvos. Quatro tamanhos relativos
 * (90/100/112/125%) aplicados na raiz: todo o texto em rem acompanha,
 * sem zoom da pagina inteira e sem quebrar o layout. A escolha fica
 * so no aparelho do visitante (localStorage), sem conta e sem custo.
 */
export default function TamanhoTexto(): ReactNode {
  const [tamanho, setTamanho] = useState(100);
  const [urlAtual, setUrlAtual] = useState('');

  useEffect(() => {
    let gravado: string | null = null;
    try {
      gravado = window.localStorage.getItem(CHAVE);
    } catch {
      gravado = null;
    }
    setTamanho(normalizarTamanho(gravado));
    setUrlAtual(window.location.pathname);
    const aoMudar = () => setUrlAtual(window.location.pathname);
    window.addEventListener('popstate', aoMudar);
    return () => window.removeEventListener('popstate', aoMudar);
  }, []);

  useEffect(() => {
    document.documentElement.style.fontSize =
      tamanho === 100 ? '' : `${tamanho}%`;
  }, [tamanho]);

  const aplicar = (novo: number) => {
    setTamanho(novo);
    try {
      window.localStorage.setItem(CHAVE, String(novo));
    } catch {
      // Sem armazenamento disponivel: vale so nesta visita.
    }
  };

  const en = urlAtual.startsWith('/en/');
  const t = en
    ? {
        grupo: 'Text size',
        diminuir: 'Smaller text',
        aumentar: 'Larger text',
        atual: `Text size ${tamanho}%`,
      }
    : {
        grupo: 'Tamanho do texto',
        diminuir: 'Diminuir o texto',
        aumentar: 'Aumentar o texto',
        atual: `Tamanho do texto ${tamanho}%`,
      };

  return (
    <div className={styles.grupo} role="group" aria-label={t.grupo}>
      <button
        type="button"
        className={styles.botao}
        aria-label={t.diminuir}
        disabled={tamanho <= 90}
        onClick={() => aplicar(passoTamanho(tamanho, -1))}>
        A−
      </button>
      <span className={styles.atual} aria-live="polite" aria-label={t.atual}>
        {tamanho}%
      </span>
      <button
        type="button"
        className={styles.botao}
        aria-label={t.aumentar}
        disabled={tamanho >= 125}
        onClick={() => aplicar(passoTamanho(tamanho, 1))}>
        A+
      </button>
    </div>
  );
}
