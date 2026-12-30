// Parser puro da última edição do Radar (sem fs): testável isolado.
// Nunca lança: formato inesperado vira {data:'', itens:[]} com aviso do chamador.
const CORES = ['vermelho', 'amarelo', 'verde'];

export function extrairItens(texto) {
  if (typeof texto !== 'string') return null;
  const m = /itens=\{\s*(\[[\s\S]*?\])\s*\}/.exec(texto);
  if (!m) return null;
  try {
    const dados = JSON.parse(m[1].replace(/,(\s*[}\]])/g, '$1'));
    return Array.isArray(dados) ? dados : null;
  } catch { return null; }
}

export function itemValido(i) {
  if (!i || typeof i.titulo !== 'string' || !i.titulo.trim()) return false;
  if (!CORES.includes(i.cor)) return false;
  if (typeof i.url !== 'string') return false;
  try { const u = new URL(i.url); return u.protocol === 'https:' || u.protocol === 'http:'; }
  catch { return false; }
}

export function selecionarItens(todos, porCor = 12) {
  if (!Array.isArray(todos)) return [];
  return CORES.flatMap((cor) =>
    todos.filter((i) => itemValido(i) && i.cor === cor)
      .slice(0, porCor)
      .map(({titulo, url}) => ({titulo: titulo.trim(), url, cor})));
}

export function parseEdicao(texto, arquivo) {
  const data = /^\d{4}-\d{2}-\d{2}/.test(arquivo ?? '') ? arquivo.slice(0, 10) : '';
  const todos = extrairItens(texto);
  if (!data || todos === null) return {data: '', itens: [], ok: false};
  return {data, itens: selecionarItens(todos), ok: true};
}

export function escolherArquivo(nomes) {
  if (!Array.isArray(nomes)) return null;
  return nomes.filter((f) => /^\d{4}-\d{2}-\d{2}\.mdx$/.test(f)).sort().pop() ?? null;
}
