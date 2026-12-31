export declare function progressoLeitura(
  scrollY: number,
  alturaDocumento: number,
  alturaJanela: number,
): number;
export declare function percentualLeitura(
  scrollY: number,
  alturaDocumento: number,
  alturaJanela: number,
): number;
export declare function criarCoalescedor(
  agendar: (cb: () => void) => void,
  executar: () => void,
): () => void;
