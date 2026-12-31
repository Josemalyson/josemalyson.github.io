// Logica pura do "Salvar para ler depois" (todas as paginas, PT/EN).
// Separada do componente para teste de regressao sem browser.
// Os salvos vivem so no aparelho do visitante (localStorage): sem conta,
// sem servidor, sem custo.

export const LIMITE_SALVOS = 50;

/** Normaliza um item salvo; retorna null se nao for utilizavel. */
export function normalizarSalvo(item) {
  if (!item || typeof item !== 'object') return null;
  const url = typeof item.url === 'string' ? item.url.trim() : '';
  const titulo = typeof item.titulo === 'string' ? item.titulo.trim() : '';
  if (!url.startsWith('/') || url.startsWith('//')) return null;
  if (!titulo) return null;
  return {url, titulo: titulo.slice(0, 160)};
}

/** Le a lista gravada (JSON); qualquer lixo vira lista vazia, sem quebrar. */
export function lerSalvos(json) {
  if (!json) return [];
  let bruto;
  try {
    bruto = JSON.parse(json);
  } catch {
    return [];
  }
  if (!Array.isArray(bruto)) return [];
  const vistos = new Set();
  const lista = [];
  for (const item of bruto) {
    const salvo = normalizarSalvo(item);
    if (!salvo || vistos.has(salvo.url)) continue;
    vistos.add(salvo.url);
    lista.push(salvo);
    if (lista.length >= LIMITE_SALVOS) break;
  }
  return lista;
}

/** Alterna: se a pagina ja esta salva, remove; senao, entra no topo. */
export function alternarSalvo(lista, item) {
  const salvo = normalizarSalvo(item);
  if (!salvo) return lista;
  if (lista.some((s) => s.url === salvo.url)) {
    return lista.filter((s) => s.url !== salvo.url);
  }
  return [salvo, ...lista].slice(0, LIMITE_SALVOS);
}

/** Remove um salvo pela URL. */
export function removerSalvo(lista, url) {
  return lista.filter((s) => s.url !== url);
}

/** A pagina atual ja esta na lista? */
export function estaSalvo(lista, url) {
  return lista.some((s) => s.url === url);
}
