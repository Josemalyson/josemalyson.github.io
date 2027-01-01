// Logica pura do "Tamanho do texto" (todas as paginas, PT/EN).
// Separada do componente para teste de regressao sem browser.
// A preferencia vive so no aparelho do visitante (localStorage):
// sem conta, sem servidor, sem custo. Percentual relativo ao tamanho
// que o navegador do visitante ja usa (respeita a fonte do sistema).

export const TAMANHOS_TEXTO = [90, 100, 112, 125];
export const TAMANHO_PADRAO = 100;

/** Normaliza qualquer valor gravado; lixo vira o padrao, sem quebrar. */
export function normalizarTamanho(valor) {
  const numero = typeof valor === 'string' ? Number(valor) : valor;
  return TAMANHOS_TEXTO.includes(numero) ? numero : TAMANHO_PADRAO;
}

/** Proximo tamanho na direcao pedida (+1 aumenta, -1 diminui), com teto. */
export function passoTamanho(atual, direcao) {
  const indice = TAMANHOS_TEXTO.indexOf(normalizarTamanho(atual));
  const proximo = Math.min(
    TAMANHOS_TEXTO.length - 1,
    Math.max(0, indice + (direcao > 0 ? 1 : -1)),
  );
  return TAMANHOS_TEXTO[proximo];
}
