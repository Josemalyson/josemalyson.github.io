import {test} from 'node:test';
import assert from 'node:assert/strict';
import {limparParaVoz, dividirTrechos, idiomaDaRota} from '../src/components/OuvirPagina/logica.mjs';

test('limpa URL, emoji e marcacao antes da voz', () => {
  assert.equal(
    limparParaVoz('Radar \u{1F534} de hoje https://example.com/x **forte**'),
    'Radar de hoje forte',
  );
});

test('divide em trechos curtos sem perder frases', () => {
  const texto = Array.from({length: 20}, (_, i) => `Frase numero ${i} do radar.`).join(' ');
  const trechos = dividirTrechos(texto, 120);
  assert.ok(trechos.length > 1);
  assert.ok(trechos.every((t) => t.length <= 120));
  assert.match(trechos.join(' '), /Frase numero 19/);
});

test('frase longa sem pontuacao e cortada no limite', () => {
  const trechos = dividirTrechos('palavra '.repeat(80), 100);
  assert.ok(trechos.length > 1);
  assert.ok(trechos.every((t) => t.length <= 100));
});

test('texto vazio nao gera trecho e idioma segue a rota', () => {
  assert.deepEqual(dividirTrechos('   '), []);
  assert.equal(idiomaDaRota('/en/radar/'), 'en-US');
  assert.equal(idiomaDaRota('/radar/2027-01-02/'), 'pt-BR');
});
