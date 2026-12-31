export declare const LIMITE_SALVOS: number;
export type Salvo = {url: string; titulo: string};
export declare function normalizarSalvo(item: unknown): Salvo | null;
export declare function lerSalvos(json: string | null): Salvo[];
export declare function alternarSalvo(lista: Salvo[], item: Salvo): Salvo[];
export declare function removerSalvo(lista: Salvo[], url: string): Salvo[];
export declare function estaSalvo(lista: Salvo[], url: string): boolean;
