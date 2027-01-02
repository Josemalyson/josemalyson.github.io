import {test} from 'node:test';
import assert from 'node:assert';
import {parseTrending} from './coletar_trending.mjs';

const bloco = (i) => `<article class="Box-row"><h2 class="h3"><a href="/dono/repo${i}">dono / repo${i}</a></h2>
<p class="col-9 color-fg-muted my-1 pr-4">Descricao ${i}</p>
<span itemprop="programmingLanguage">TypeScript</span>
<a href="/dono/repo${i}/stargazers">1,234</a><a href="/dono/repo${i}/forks">56</a>
<span>789 stars today</span></article>`;

test('parseia janela valida', () => {
  const repos = parseTrending(Array.from({length: 12}, (_, i) => bloco(i)).join(''), 'daily');
  assert.equal(repos.length, 12);
  assert.equal(repos[0].full_name, 'dono/repo0');
  assert.equal(repos[0].stars_gained, 789);
  assert.equal(repos[0].stargazers_count, 1234);
  assert.equal(repos[0].language, 'TypeScript');
});

test('formato quebrado lanca erro (fallback mantem ultimo bom)', () => {
  assert.throws(() => parseTrending('<html>mudou</html>', 'daily'));
});

test('decodifica entidades e exige linguagem na maioria', () => {
  const html = Array.from({length: 12}, (_, i) => bloco(i).replace('Descricao', 'A &amp; B -&gt;')).join('');
  assert.match(parseTrending(html, 'daily')[0].description, /A & B ->/);
  const semLang = Array.from({length: 12}, (_, i) => bloco(i).replace(/<span itemprop="programmingLanguage">[^<]+<\/span>/, '')).join('');
  assert.throws(() => parseTrending(semLang, 'daily'), /sem linguagem/);
});
