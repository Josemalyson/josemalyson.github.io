import React, {useEffect, useState, type ReactNode} from 'react';
import styles from './styles.module.css';

/**
 * Splash curto de entrada com o avatar pixel art.
 *
 * - Não bloqueia: pointer-events: none desde o início, sem foco,
 *   sem travar scroll; some sozinho (load ou timeout curto).
 * - Uma vez por sessão (sessionStorage): navegação interna e
 *   recargas na mesma aba não repetem.
 * - prefers-reduced-motion: sem animação de entrada/saída,
 *   remoção quase imediata após montar.
 * - Sem JS: a animação CSS esconde o overlay (forwards) — a
 *   página nunca fica atrás de um splash preso.
 * - Se a imagem falhar, cai para o monograma JO discreto.
 * - WebP animado gerado no build (~160 KB vs 733 KB do GIF,
 *   fallback GIF no <picture>): prioridade baixa e decode assíncrono
 *   para não competir com o conteúdo da página.
 */

const SESSION_KEY = 'jm-avatar-splash-seen';

export default function AvatarLoading(): ReactNode {
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(SESSION_KEY) === '1';
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      seen = false; // storage indisponível: mostra uma vez e some
    }
    if (seen) {
      setVisible(false);
      return undefined;
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const minShow = reduced ? 120 : 650;
    const maxShow = reduced ? 300 : 1400;
    const started = Date.now();
    let hideTimer: number | undefined;
    let removeTimer: number | undefined;

    const hide = () => {
      const wait = Math.max(0, minShow - (Date.now() - started));
      hideTimer = window.setTimeout(() => {
        if (reduced) {
          setVisible(false);
          return;
        }
        setLeaving(true);
        removeTimer = window.setTimeout(() => setVisible(false), 200);
      }, wait);
    };

    const capTimer = window.setTimeout(hide, maxShow);
    if (document.readyState === 'complete') {
      hide();
    } else {
      window.addEventListener('load', hide, {once: true});
    }

    return () => {
      window.clearTimeout(capTimer);
      if (hideTimer) window.clearTimeout(hideTimer);
      if (removeTimer) window.clearTimeout(removeTimer);
      window.removeEventListener('load', hide);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`${styles.splash} ${leaving ? styles.leaving : ''}`}
      role="status"
      aria-label="Carregando">
      <div className={styles.box}>
        {imgError ? (
          <div className={styles.monogram} aria-hidden="true">
            JO
          </div>
        ) : (
          <picture>
            <source type="image/webp" srcSet="/img/otimizado/avatar-loading-240.webp" />
            <img
              className={styles.avatar}
              src="/img/avatar-loading.gif"
              alt="Josemalyson em pixel art trabalhando no laptop"
              width={240}
              height={240}
              fetchPriority="low"
              decoding="async"
              onError={() => setImgError(true)}
            />
          </picture>
        )}
        <p className={styles.caption}>Josemalyson Oliveira</p>
      </div>
    </div>
  );
}
