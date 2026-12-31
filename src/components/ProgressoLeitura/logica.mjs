// Logica pura da barra de progresso de leitura (todas as paginas, PT/EN).
// Separada do componente para teste de regressao sem browser.

/** Fracao lida da pagina: 0 no topo, 1 no fim. Pagina curta = 1. */
export function progressoLeitura(scrollY, alturaDocumento, alturaJanela) {
  const rolavel = alturaDocumento - alturaJanela;
  if (!Number.isFinite(rolavel) || rolavel <= 0) return 1;
  const fracao = scrollY / rolavel;
  if (!Number.isFinite(fracao)) return 0;
  return Math.min(1, Math.max(0, fracao));
}

/** Percentual inteiro para aria-valuenow (0..100). */
export function percentualLeitura(scrollY, alturaDocumento, alturaJanela) {
  return Math.round(progressoLeitura(scrollY, alturaDocumento, alturaJanela) * 100);
}

/**
 * Coalesce de chamadas: N pedidos seguidos viram 1 execucao no proximo
 * quadro (requestAnimationFrame injetado). Usado pelo Root para o
 * MutationObserver nao varrer o DOM inteiro a cada mutacao.
 */
export function criarCoalescedor(agendar, executar) {
  let pendente = false;
  return function pedir() {
    if (pendente) return;
    pendente = true;
    agendar(() => {
      pendente = false;
      executar();
    });
  };
}
