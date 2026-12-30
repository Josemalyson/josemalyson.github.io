import React, {useCallback, useEffect, useRef, useState, type ReactNode} from 'react';
import {createPortal} from 'react-dom';
import {Icon} from '@site/src/components/identidade/icons';
import styles from './styles.module.css';

/**
 * AlvoPrompt — "escolheu o alvo no radar", em tela cheia.
 *
 * O usuário mira num artigo; abre um modal fullscreen com o fundo
 * desfocado, a varredura gira, a mira trava no alvo, acerta e revela o
 * prompt de implementação pronto para colar num agente de código.
 * Template único: só a URL do artigo selecionado muda.
 * Acessível: foco preso no modal, Esc fecha, foco retorna ao botão.
 * prefers-reduced-motion: sem animação, resultado imediato.
 */

export function promptImplementacao(url: string, en = false): string {
  return en
    ? [
        `Implement what this article describes: ${url}`,
        '',
        '1. Read the article in full and extract the technique, the prerequisites and the expected outcome.',
        '2. Inspect this repository first: stack, conventions and existing tests. Adapt the technique to the project — do not copy it blindly.',
        '3. Implement in small, verifiable steps. Run the existing tests/build after each step.',
        '4. Add a regression test that proves the new behavior.',
        '5. Report what changed, how it was verified, and anything from the article that does not apply here — with the reason.',
      ].join('\n')
    : [
        `Implemente o que este artigo descreve: ${url}`,
        '',
        '1. Leia o artigo inteiro e extraia a técnica, os pré-requisitos e o resultado esperado.',
        '2. Inspecione este repositório antes: stack, convenções e testes existentes. Adapte a técnica ao projeto — não copie cegamente.',
        '3. Implemente em passos pequenos e verificáveis. Rode os testes/build existentes após cada passo.',
        '4. Adicione um teste de regressão que prove o comportamento novo.',
        '5. Reporte o que mudou, como foi verificado e o que do artigo não se aplica aqui — com o motivo.',
      ].join('\n');
}

type Fase = 'mirando' | 'acerto';

export default function AlvoPrompt({
  url,
  titulo,
  en = false,
}: {
  url: string;
  titulo?: string;
  en?: boolean;
}): ReactNode {
  const [aberto, setAberto] = useState(false);
  const [fase, setFase] = useState<Fase>('mirando');
  const [copiado, setCopiado] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const botaoRef = useRef<HTMLButtonElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const prompt = promptImplementacao(url, en);

  const fechar = useCallback(() => {
    window.clearTimeout(timer.current);
    setAberto(false);
    botaoRef.current?.focus();
  }, []);

  const mirar = () => {
    setCopiado(false);
    const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setFase(reduzido ? 'acerto' : 'mirando');
    setAberto(true);
    if (!reduzido) {
      timer.current = window.setTimeout(() => setFase('acerto'), 1600);
    }
  };

  // Foco inicial, trava de rolagem, Esc e foco preso enquanto aberto.
  useEffect(() => {
    if (!aberto) return undefined;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    modalRef.current?.focus();

    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        fechar();
        return;
      }
      if (e.key !== 'Tab' || !modalRef.current) return;
      const focaveis = modalRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], pre[tabindex]',
      );
      if (focaveis.length === 0) return;
      const primeiro = focaveis[0];
      const ultimo = focaveis[focaveis.length - 1];
      if (e.shiftKey && document.activeElement === primeiro) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primeiro.focus();
      }
    };
    document.addEventListener('keydown', aoTeclar);
    return () => {
      document.body.style.overflow = anterior;
      document.removeEventListener('keydown', aoTeclar);
    };
  }, [aberto, fechar]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  };

  const rotulo = en
    ? `Target this article and generate the implementation prompt${titulo ? `: ${titulo}` : ''}`
    : `Mirar neste artigo e gerar o prompt de implementação${titulo ? `: ${titulo}` : ''}`;

  return (
    <div className={styles.alvo}>
      <button
        ref={botaoRef}
        type="button"
        className={styles.mirar}
        onClick={mirar}
        aria-haspopup="dialog"
        aria-label={rotulo}>
        <span className={styles.mira} aria-hidden="true">
          <Icon name="alvo" size={18} />
        </span>
        {en ? 'Target & generate prompt' : 'Mirar alvo e gerar prompt'}
      </button>

      {aberto
        ? createPortal(
            <div className={styles.fundo} onClick={fechar}>
              <div
                ref={modalRef}
                className={styles.modal}
                role="dialog"
                aria-modal="true"
                aria-label={rotulo}
                tabIndex={-1}
                onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  className={styles.fechar}
                  onClick={fechar}
                  aria-label={en ? 'Close' : 'Fechar'}>
                  ×
                </button>

                <div
                  className={`${styles.radar} ${fase === 'acerto' ? styles.acertou : ''}`}
                  aria-hidden="true">
                  <span className={styles.anel} />
                  <span className={`${styles.anel} ${styles.anelMeio}`} />
                  <span className={`${styles.anel} ${styles.anelDentro}`} />
                  <span className={styles.varredura} />
                  <span className={styles.cruzH} />
                  <span className={styles.cruzV} />
                  <span className={`${styles.canto} ${styles.cantoTL}`} />
                  <span className={`${styles.canto} ${styles.cantoTR}`} />
                  <span className={`${styles.canto} ${styles.cantoBL}`} />
                  <span className={`${styles.canto} ${styles.cantoBR}`} />
                  <span className={styles.blip} />
                </div>

                <p className={styles.estado} role="status" aria-live="polite">
                  {fase === 'mirando'
                    ? en ? 'Locking onto the target…' : 'Travando a mira no alvo…'
                    : en ? 'Target hit — prompt ready' : 'Alvo acertado — prompt pronto'}
                </p>
                {titulo ? <p className={styles.titulo}>{titulo}</p> : null}

                {fase === 'acerto' ? (
                  <div className={styles.resultado}>
                    <pre className={styles.prompt} tabIndex={0}>{prompt}</pre>
                    <div className={styles.acoes}>
                      <button type="button" className={styles.copiar} onClick={copiar}>
                        {copiado ? (en ? 'Copied' : 'Copiado') : en ? 'Copy prompt' : 'Copiar prompt'}
                      </button>
                      <button type="button" className={styles.voltar} onClick={fechar}>
                        {en ? 'Back to the article' : 'Voltar ao artigo'}
                      </button>
                    </div>
                    <span className={styles.srOnly} role="status" aria-live="polite">
                      {copiado ? (en ? 'Prompt copied.' : 'Prompt copiado.') : ''}
                    </span>
                  </div>
                ) : null}
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
