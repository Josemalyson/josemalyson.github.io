// Busca instantânea nos itens da edição: texto livre, sem acento,
// casa título, resumo, fonte (domínio), tipo e temas. Todos os termos
// digitados precisam aparecer (AND), em qualquer campo.
export function normalizar(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

export function itemCasaBusca(item, consulta) {
  const termos = normalizar(consulta).split(/\s+/).filter(Boolean);
  if (termos.length === 0) return true;
  let fonte = '';
  try {
    fonte = item.url ? new URL(item.url).hostname.replace(/^www\./, '') : '';
  } catch {
    fonte = '';
  }
  const texto = normalizar(
    [item.titulo, item.resumo, item.tipo, fonte, ...(item.temas ?? [])].join(' '),
  );
  return termos.every((t) => texto.includes(t));
}
