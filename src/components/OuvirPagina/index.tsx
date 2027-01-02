import React, {useEffect, useRef, useState, type ReactNode} from 'react';
import {dividirTrechos, idiomaDaRota} from './logica.mjs';
import styles from './styles.module.css';

type Estado = 'parado' | 'ouvindo' | 'pausado';

/**
 * "Ouvir esta pagina" em TODAS as paginas (PT e EN), montado pelo
 * Root do tema. Usa a voz do proprio navegador (Web Speech API):
 * sem custo, sem chave, sem rede e sem enviar texto para fora.
 * Le so o conteudo principal (main), trecho a trecho, com pausar,
 * continuar e parar. Trocar de pagina para a leitura na hora.
 */
export default function OuvirPagina(): ReactNode {
  const [suportado, setSuportado] = useState(false);
  const [estado, setEstado] = useState<Estado>('parado');
  const [urlAtual, setUrlAtual] = useState('');
  const rotaRef = useRef('');

  useEffect(() => {
    setSuportado(
      typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        typeof SpeechSynthesisUtterance !== 'undefined',
    );
    rotaRef.current = window.location.pathname;
    setUrlAtual(window.location.pathname);
    const vigia = window.setInterval(() => {
      if (window.location.pathname !== rotaRef.current) {
        rotaRef.current = window.location.pathname;
        setUrlAtual(window.location.pathname);
        window.speechSynthesis?.cancel();
        setEstado('parado');
      }
    }, 1000);
    return () => {
      window.clearInterval(vigia);
      window.speechSynthesis?.cancel();
    };
  }, []);

  if (!suportado) return null;

  const en = urlAtual.startsWith('/en/');
  const t = en
    ? {grupo: 'Listen to this page', ouvir: 'Listen', pausar: 'Pause', continuar: 'Resume', parar: 'Stop'}
    : {grupo: 'Ouvir esta página', ouvir: 'Ouvir', pausar: 'Pausar', continuar: 'Continuar', parar: 'Parar'};

  const parar = () => {
    window.speechSynthesis.cancel();
    setEstado('parado');
  };

  const ouvir = () => {
    const principal = document.querySelector('main');
    if (!principal) return;
    const copia = principal.cloneNode(true) as HTMLElement;
    copia
      .querySelectorAll('nav, button, input, select, textarea, script, style, [aria-hidden="true"]')
      .forEach((el) => el.remove());
    const trechos = dividirTrechos(copia.innerText ?? copia.textContent ?? '');
    if (trechos.length === 0) return;
    const idioma = idiomaDaRota(window.location.pathname);
    const voz =
      window.speechSynthesis
        .getVoices()
        .find((v) => v.lang?.toLowerCase().startsWith(idioma.slice(0, 2))) ?? null;
    window.speechSynthesis.cancel();
    trechos.forEach((trecho, indice) => {
      const fala = new SpeechSynthesisUtterance(trecho);
      fala.lang = idioma;
      if (voz) fala.voice = voz;
      if (indice === trechos.length - 1) {
        fala.onend = () => setEstado('parado');
        fala.onerror = () => setEstado('parado');
      }
      window.speechSynthesis.speak(fala);
    });
    setEstado('ouvindo');
  };

  const alternarPausa = () => {
    if (estado === 'ouvindo') {
      window.speechSynthesis.pause();
      setEstado('pausado');
    } else if (estado === 'pausado') {
      window.speechSynthesis.resume();
      setEstado('ouvindo');
    }
  };

  return (
    <div className={styles.grupo} role="group" aria-label={t.grupo}>
      {estado === 'parado' ? (
        <button type="button" className={styles.botao} aria-label={t.grupo} onClick={ouvir}>
          {t.ouvir}
        </button>
      ) : (
        <>
          <button type="button" className={styles.botao} onClick={alternarPausa}>
            {estado === 'ouvindo' ? t.pausar : t.continuar}
          </button>
          <button type="button" className={styles.botao} onClick={parar}>
            {t.parar}
          </button>
        </>
      )}
    </div>
  );
}
