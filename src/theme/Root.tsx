import React, {useEffect, type ReactNode} from 'react';
import AvatarLoading from '@site/src/components/AvatarLoading';
import VoltarAoTopo from '@site/src/components/VoltarAoTopo';
import ProgressoLeitura from '@site/src/components/ProgressoLeitura';
import SalvarParaDepois from '@site/src/components/SalvarParaDepois';
import TamanhoTexto from '@site/src/components/TamanhoTexto';
import OuvirPagina from '@site/src/components/OuvirPagina';
import {criarCoalescedor} from '@site/src/components/ProgressoLeitura/logica.mjs';
import {deveMarcarReveal, deveRevelar} from '@site/src/theme/reveal-logica.mjs';

/**
 * Root do tema (swizzle): splash, voltar ao topo e o gate de movimento
 * das skills MengTo/Skills (2026-12-30):
 * - animation-on-scroll: secoes .reveal-on-scroll aparecem uma vez;
 * - optimize-web-animations: animacao infinita fora da tela pausa,
 *   e aba oculta pausa tudo. Cleanup completo no unmount.
 *
 * Regra do Josemalyson (2026-12-30): melhoria vale para TODAS as
 * paginas. Por isso o reveal nao depende de cada pagina marcar suas
 * secoes: o Root marca automaticamente secoes, artigos e cards de
 * qualquer rota (radar, dia, funcionalidades, trending, blog, guias,
 * videos, newsletter, apoiar, trilhas, busca, 404, PT e EN) e de
 * paginas futuras. So marca o que esta abaixo da dobra, para nunca
 * piscar conteudo ja visivel; movimento reduzido nao marca nada.
 *
 * Bug 2027-01-01: secao mais alta que a janela marcada como bloco
 * nunca atingia o limiar de 12% do observer e os cards ficavam em
 * branco. Bloco alto nao e escondido (os filhos animam um a um) e
 * o observer revela com qualquer pixel visivel. Logica pura e
 * teste de regressao em reveal-logica.mjs / scripts/reveal.test.mjs.
 */
const ANIMADOS =
  '[class*="varredura"],[class*="sweep"],[class*="vapor"],[class*="blip"],[class*="badge"]';
const REVELAVEIS =
  'main section, main article, main [class*="card_"], main [class*="Card"], ' +
  'main .theme-doc-markdown > h2, main .markdown > h2';

export default function Root({children}: {children: ReactNode}): ReactNode {
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const revelar = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (
            deveRevelar({
              isIntersecting: entry.isIntersecting,
              bottom: entry.boundingClientRect.bottom,
            })
          ) {
            entry.target.classList.add('is-visible');
            revelar.unobserve(entry.target);
          }
        });
      },
      {threshold: 0, rootMargin: '0px 0px -8% 0px'},
    );
    const pausar = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle('is-offscreen', !entry.isIntersecting);
        });
      },
      {threshold: 0.01},
    );
    const marcar = () => {
      if (reduzido) return;
      document.querySelectorAll(REVELAVEIS).forEach((el) => {
        const alvo = el as HTMLElement;
        if (alvo.dataset.revealMarcado) return;
        if (alvo.closest('[role="dialog"], header, footer, nav')) return;
        if (alvo.parentElement?.closest('.reveal-on-scroll')) return;
        const caixa = alvo.getBoundingClientRect();
        if (
          !deveMarcarReveal({
            altura: caixa.height,
            topo: caixa.top,
            alturaJanela: window.innerHeight,
          })
        )
          return;
        alvo.dataset.revealMarcado = '1';
        alvo.classList.add('reveal-on-scroll');
      });
    };
    const observar = () => {
      marcar();
      document.querySelectorAll('.reveal-on-scroll:not(.is-visible)').forEach((el) => {
        if (reduzido) el.classList.add('is-visible');
        else revelar.observe(el);
      });
      document.querySelectorAll(ANIMADOS).forEach((el) => pausar.observe(el));
    };
    observar();
    // Coalesce: varias mutacoes no mesmo quadro viram 1 varredura, nao N
    // (antes cada mutacao rodava querySelectorAll na pagina inteira).
    const pedirObservar = criarCoalescedor(
      (cb) => window.requestAnimationFrame(cb),
      observar,
    );
    const mutacao = new MutationObserver(pedirObservar);
    mutacao.observe(document.body, {childList: true, subtree: true});
    const visibilidade = () => {
      document.documentElement.classList.toggle('animacoes-pausadas', document.hidden);
    };
    document.addEventListener('visibilitychange', visibilidade);
    return () => {
      revelar.disconnect();
      pausar.disconnect();
      mutacao.disconnect();
      document.removeEventListener('visibilitychange', visibilidade);
      document.documentElement.classList.remove('animacoes-pausadas');
    };
  }, []);

  return (
    <>
      <ProgressoLeitura />
      {children}
      <AvatarLoading />
      <VoltarAoTopo />
      <SalvarParaDepois />
      <TamanhoTexto />
      <OuvirPagina />
    </>
  );
}
