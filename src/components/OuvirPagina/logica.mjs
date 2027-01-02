// Logica pura do "Ouvir esta pagina": limpa o texto para a voz do
// navegador e divide em trechos curtos (frase a frase), porque uma
// pagina inteira numa unica fala trava em alguns navegadores e nao
// deixa pausar/parar com previsibilidade. Teste:
// scripts/ouvir-pagina.test.mjs

const URL_RE = /https?:\/\/\S+/g;
// Faixas de emoji/simbolos decorativos que a voz leria como ruido.
const EMOJI_RE = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu;

export function limparParaVoz(texto) {
  return String(texto ?? '')
    .replace(URL_RE, ' ')
    .replace(EMOJI_RE, ' ')
    .replace(/[#*_`>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function dividirTrechos(texto, maximo = 180) {
  const limpo = limparParaVoz(texto);
  if (!limpo) return [];
  const frases = limpo.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [limpo];
  const trechos = [];
  let atual = '';
  const empurrar = () => { if (atual.trim()) trechos.push(atual.trim()); atual = ''; };
  for (const fraseBruta of frases) {
    let frase = fraseBruta.trim();
    while (frase.length > maximo) {
      const corte = frase.lastIndexOf(' ', maximo);
      const fim = corte > 40 ? corte : maximo;
      if (atual) empurrar();
      trechos.push(frase.slice(0, fim).trim());
      frase = frase.slice(fim).trim();
    }
    if (!frase) continue;
    if (atual && atual.length + 1 + frase.length > maximo) empurrar();
    atual = atual ? `${atual} ${frase}` : frase;
  }
  empurrar();
  return trechos;
}

export function idiomaDaRota(pathname) {
  return String(pathname ?? '').startsWith('/en/') ? 'en-US' : 'pt-BR';
}
