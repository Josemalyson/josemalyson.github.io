// Logica pura do reveal-on-scroll (todas as paginas, PT/EN).
// Separada do Root para teste de regressao sem browser.
//
// Bug 2027-01-01 (link da newsletter no mobile): as secoes da edicao
// do Radar (7.401 a 10.325 px de altura numa janela de 844 px) eram
// marcadas como um bloco so de .reveal-on-scroll. O observer pedia
// 12% do bloco visivel, mas o maximo visivel de um bloco mais alto
// que a janela e a propria janela: 844/10.325 = 8% < 12%. O limiar
// era inalcancavel, a secao nunca ganhava .is-visible e 64 dos 74
// cards ficavam em branco mesmo rolando a pagina inteira.
//
// Correcao na causa, em duas partes:
// 1. Bloco mais alto que a janela nunca e escondido como bloco;
//    quem anima sao os filhos (cards), um a um.
// 2. O observer revela com qualquer pixel visivel (threshold 0),
//    entao nenhum elemento marcado depende de uma fracao que a
//    geometria pode tornar inalcancavel.

/** Altura maxima de um bloco escondido pelo reveal, em janelas. */
export const LIMITE_ALTURA_REVEAL = 1.2;

/**
 * Decide se um elemento pode ser marcado .reveal-on-scroll.
 * So abaixo da dobra (nunca piscar conteudo ja visivel), com altura
 * minima e nunca mais alto que LIMITE_ALTURA_REVEAL janelas.
 */
export function deveMarcarReveal({altura, topo, alturaJanela}) {
  if (!Number.isFinite(altura) || !Number.isFinite(topo)) return false;
  if (!Number.isFinite(alturaJanela) || alturaJanela <= 0) return false;
  if (altura < 40) return false;
  if (topo < alturaJanela * 0.92) return false;
  if (altura > alturaJanela * LIMITE_ALTURA_REVEAL) return false;
  return true;
}

/**
 * Decide se um elemento marcado deve ser revelado agora: entrou na
 * tela ou ja passou dela (abertura ja rolada, ancora, restauracao
 * de rolagem). Elemento acima da tela nunca fica preso invisivel.
 */
export function deveRevelar({isIntersecting, bottom}) {
  return Boolean(isIntersecting) || (Number.isFinite(bottom) && bottom < 0);
}
