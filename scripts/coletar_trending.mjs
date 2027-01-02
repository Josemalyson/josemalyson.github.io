// Coleta o GitHub Trending oficial (daily/weekly/monthly) e grava
// static/data/trending.json. Sem chave, sem custo: pagina publica.
// Validacao de formato: se qualquer janela vier com menos de 10 repos
// ou sem estrelas ganhas, sai com erro e NAO toca no JSON existente
// (fallback = ultimo dado bom, com a data visivel na pagina).
import {writeFileSync, readFileSync, existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';

const JANELAS = ['daily', 'weekly', 'monthly'];
const SAIDA = join(dirname(fileURLToPath(import.meta.url)), '..', 'static', 'data', 'trending.json');

const ENTIDADES = {'&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&apos;': "'"};
const decodificar = (t) => t.replace(/&(?:amp|lt|gt|quot|apos|#39);/g, (e) => ENTIDADES[e]);

export function parseTrending(html, janela) {
  const blocos = html.split('<article class="Box-row">').slice(1);
  const repos = [];
  for (const bloco of blocos) {
    const nome = bloco.match(/<h2[^>]*>[\s\S]*?href="\/([^"/]+\/[^"/]+)"/);
    if (!nome) continue;
    const fullName = nome[1].trim();
    const desc = bloco.match(/<p class="col-9[^"]*">([\s\S]*?)<\/p>/);
    const linguagem = bloco.match(/itemprop="programmingLanguage">([^<]+)</);
    const estrelas = bloco.match(new RegExp(`href="/${fullName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/stargazers"[^>]*>([\\s\\S]*?)</a>`));
    const forks = bloco.match(new RegExp(`href="/${fullName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/forks"[^>]*>([\\s\\S]*?)</a>`));
    const ganhas = bloco.match(/([\d,]+)\s+stars\s+(?:today|this week|this month)/);
    const numero = (m) => (m ? parseInt(m[1].replace(/<[^>]+>/g, '').replace(/[^\d]/g, ''), 10) || null : null);
    repos.push({
      full_name: fullName,
      html_url: `https://github.com/${fullName}`,
      description: desc ? decodificar(desc[1].replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim() : null,
      language: linguagem ? linguagem[1].trim() : null,
      stargazers_count: numero(estrelas),
      forks_count: numero(forks),
      stars_gained: ganhas ? parseInt(ganhas[1].replace(/,/g, ''), 10) : null,
    });
  }
  if (repos.length < 10) throw new Error(`${janela}: so ${repos.length} repos parseados (formato mudou?)`);
  const semGanhas = repos.filter((r) => r.stars_gained == null).length;
  if (semGanhas > repos.length / 2) throw new Error(`${janela}: ${semGanhas}/${repos.length} sem estrelas ganhas (formato mudou?)`);
  const semLinguagem = repos.filter((r) => !r.language).length;
  if (semLinguagem > repos.length / 2) throw new Error(`${janela}: ${semLinguagem}/${repos.length} sem linguagem (formato mudou? filtro Linguagem ficaria vazio)`);
  return repos;
}

async function coletar() {
  const dados = {source: 'https://github.com/trending', collected_at: new Date().toISOString(), windows: {}};
  for (const janela of JANELAS) {
    const resp = await fetch(`https://github.com/trending?since=${janela}`, {
      headers: {'User-Agent': 'RadarDeIA-trending-colector (josemalyson.github.io)'},
    });
    if (!resp.ok) throw new Error(`${janela}: HTTP ${resp.status}`);
    dados.windows[janela] = parseTrending(await resp.text(), janela);
    console.log(janela, dados.windows[janela].length, 'repos; topo:', dados.windows[janela][0].full_name);
  }
  writeFileSync(SAIDA, JSON.stringify(dados, null, 1) + '\n');
  console.log('gravado', SAIDA, dados.collected_at);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  coletar().catch((e) => {
    console.error('coleta falhou, mantendo ultimo dado bom:', e.message);
    if (existsSync(SAIDA)) console.error('fallback:', JSON.parse(readFileSync(SAIDA, 'utf8')).collected_at);
    process.exit(1);
  });
}
