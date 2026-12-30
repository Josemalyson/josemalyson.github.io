import React, {useCallback, useEffect, useRef, useState, type ReactNode} from 'react';
import {createPortal} from 'react-dom';
import {Icon} from '@site/src/components/identidade/icons';
import styles from './styles.module.css';
import {promptImplementacao, indiceProximoFoco} from './logica.mjs';

export {promptImplementacao};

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
  const [erroCopia, setErroCopia] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const botaoRef = useRef<HTMLButtonElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const promptRef = useRef<HTMLPreElement>(null);
  const prompt = promptImplementacao(url, en);

  const fechar = useCallback(() => {
    window.clearTimeout(timer.current);
    setAberto(false);
    botaoRef.current?.focus();
  }, []);

  const mirar = () => {
    setCopiado(false);
    setErroCopia(false);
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
      const atual = Array.from(focaveis).indexOf(
        document.activeElement as HTMLElement,
      );
      const proximo = indiceProximoFoco(atual, focaveis.length, e.shiftKey);
      if (proximo >= 0) {
        e.preventDefault();
        focaveis[proximo].focus();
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
      setErroCopia(false);
    } catch {
      // Sem permissão de clipboard (ou contexto inseguro): seleciona
      // o texto do prompt para o Ctrl+C manual e avisa — antes a
      // falha era silenciosa e parecia que nada tinha acontecido.
      setCopiado(false);
      setErroCopia(true);
      const pre = promptRef.current;
      if (pre) {
        const selecao = window.getSelection();
        const faixa = document.createRange();
        faixa.selectNodeContents(pre);
        selecao?.removeAllRanges();
        selecao?.addRange(faixa);
        pre.focus();
      }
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
        {en ? 'Aim at target and generate prompt' : 'Mirar alvo e gerar prompt'}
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
                    <pre ref={promptRef} className={styles.prompt} tabIndex={0}>{prompt}</pre>
                    <div className={styles.acoes}>
                      <button type="button" className={styles.copiar} onClick={copiar}>
                        {copiado ? (en ? 'Copied' : 'Copiado') : en ? 'Copy prompt' : 'Copiar prompt'}
                      </button>
                      <button type="button" className={styles.voltar} onClick={fechar}>
                        {en ? 'Back to the article' : 'Voltar ao artigo'}
                      </button>
                    </div>
                    <span className={styles.srOnly} role="status" aria-live="polite">
                      {copiado
                        ? en ? 'Prompt copied.' : 'Prompt copiado.'
                        : erroCopia
                          ? en
                            ? 'Copy failed; the prompt text is selected — press Ctrl+C.'
                            : 'A cópia falhou; o texto do prompt está selecionado — aperte Ctrl+C.'
                          : ''}
                    </span>
                    {erroCopia ? (
                      <p className={styles.estado} role="alert">
                        {en
                          ? 'Copy failed — text selected, press Ctrl+C.'
                          : 'A cópia falhou — texto selecionado, aperte Ctrl+C.'}
                      </p>
                    ) : null}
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
