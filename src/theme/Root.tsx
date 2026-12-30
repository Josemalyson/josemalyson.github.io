import React, {useEffect, type ReactNode} from 'react';
import AvatarLoading from '@site/src/components/AvatarLoading';
import VoltarAoTopo from '@site/src/components/VoltarAoTopo';

/**
 * Root do tema (swizzle): splash, voltar ao topo e o gate de movimento
 * das skills MengTo/Skills (2026-12-30):
 * - animation-on-scroll: secoes .reveal-on-scroll aparecem uma vez;
 * - optimize-web-animations: animacao infinita fora da tela pausa,
 *   e aba oculta pausa tudo. Cleanup completo no unmount.
 */
const ANIMADOS =
  '[class*="varredura"],[class*="sweep"],[class*="vapor"],[class*="blip"],[class*="badge"]';

export default function Root({children}: {children: ReactNode}): ReactNode {
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const revelar = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revelar.unobserve(entry.target);
          }
        });
      },
      {threshold: 0.12, rootMargin: '0px 0px -8% 0px'},
    );
    const pausar = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle('is-offscreen', !entry.isIntersecting);
        });
      },
      {threshold: 0.01},
    );
    const observar = () => {
      document.querySelectorAll('.reveal-on-scroll:not(.is-visible)').forEach((el) => {
        if (reduzido) el.classList.add('is-visible');
        else revelar.observe(el);
      });
      document.querySelectorAll(ANIMADOS).forEach((el) => pausar.observe(el));
    };
    observar();
    const mutacao = new MutationObserver(observar);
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
      {children}
      <AvatarLoading />
      <VoltarAoTopo />
    </>
  );
}
