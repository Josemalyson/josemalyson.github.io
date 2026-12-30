import React, {useEffect, useRef, useState, type ReactNode} from 'react';
import {Icon} from '@site/src/components/identidade/icons';
import styles from './styles.module.css';

/**
 * AlvoPrompt — "escolheu o alvo no radar".
 *
 * O usuário mira num artigo; a mira trava (varredura + cantos convergindo),
 * acerta e gera o prompt de implementação pronto para colar num agente de
 * código. Template único: só a URL do artigo selecionado muda.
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

type Fase = 'idle' | 'mirando' | 'acerto';

export default function AlvoPrompt({
  url,
  titulo,
  en = false,
}: {
  url: string;
  titulo?: string;
  en?: boolean;
}): ReactNode {
  const [fase, setFase] = useState<Fase>('idle');
  const [copiado, setCopiado] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const prompt = promptImplementacao(url, en);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const mirar = () => {
    if (fase === 'mirando') return;
    setCopiado(false);
    const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduzido) {
      setFase('acerto');
      return;
    }
    setFase('mirando');
    timer.current = window.setTimeout(() => setFase('acerto'), 950);
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  };

  return (
    <div className={styles.alvo}>
      <button
        type="button"
        className={`${styles.mirar} ${fase === 'mirando' ? styles.mirando : ''} ${fase === 'acerto' ? styles.acertou : ''}`}
        onClick={mirar}
        aria-expanded={fase === 'acerto'}
        aria-label={
          en
            ? `Target this article and generate the implementation prompt${titulo ? `: ${titulo}` : ''}`
            : `Mirar neste artigo e gerar o prompt de implementação${titulo ? `: ${titulo}` : ''}`
        }>
        <span className={styles.mira} aria-hidden="true">
          <Icon name="alvo" size={18} />
        </span>
        {fase === 'mirando'
          ? en ? 'Locking target…' : 'Travando no alvo…'
          : fase === 'acerto'
            ? en ? 'Target hit — prompt ready' : 'Alvo acertado — prompt pronto'
            : en ? 'Target & generate prompt' : 'Mirar alvo e gerar prompt'}
      </button>

      <p className={styles.srOnly} role="status" aria-live="polite">
        {fase === 'mirando'
          ? en ? 'Locking onto the target.' : 'Travando a mira no alvo.'
          : fase === 'acerto'
            ? en ? 'Target hit. Implementation prompt generated below.' : 'Alvo acertado. Prompt de implementação gerado abaixo.'
            : ''}
      </p>

      {fase === 'acerto' ? (
        <div className={styles.resultado}>
          <pre className={styles.prompt} tabIndex={0}>{prompt}</pre>
          <button type="button" className={styles.copiar} onClick={copiar}>
            {copiado ? (en ? 'Copied' : 'Copiado') : en ? 'Copy prompt' : 'Copiar prompt'}
          </button>
          <span className={styles.srOnly} role="status" aria-live="polite">
            {copiado ? (en ? 'Prompt copied.' : 'Prompt copiado.') : ''}
          </span>
        </div>
      ) : null}
    </div>
  );
}
