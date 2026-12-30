/**
 * Lógica pura do AlvoPrompt (sem React), testável com node --test
 * (scripts/alvo-prompt.test.mjs), no mesmo padrão de
 * scripts/ultimo-radar.mjs.
 */

/** Prompt de implementação gerado ao acertar o alvo. Só a URL muda. */
export function promptImplementacao(url, en = false) {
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

/**
 * Próximo índice de foco dentro do modal, ou -1 para deixar o Tab
 * seguir o fluxo natural (foco no meio da lista).
 *
 * `atual` é o índice do elemento focado na lista de focáveis, ou -1
 * quando o foco está fora dela — caso real ao abrir: o foco inicial
 * vai para o próprio modal (tabIndex -1), que não está na lista.
 * Sem tratar esse caso, Shift+Tab logo após abrir escapava do modal
 * para a página atrás dele (regressão coberta em teste).
 */
export function indiceProximoFoco(atual, total, shift) {
  if (total <= 0) return -1;
  if (atual === -1) return shift ? total - 1 : 0;
  if (shift && atual === 0) return total - 1;
  if (!shift && atual === total - 1) return 0;
  return -1;
}
