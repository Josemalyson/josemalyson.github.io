import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
  alternarSalvo,
  estaSalvo,
  lerSalvos,
  removerSalvo,
} from '../src/components/SalvarParaDepois/logica.mjs';

const a = {url: '/radar/2026-12-31/', titulo: 'Radar 31/12'};
const b = {url: '/blog/x/', titulo: 'Artigo X'};

test('salvar entra no topo e salvar de novo remove', () => {
  let lista = alternarSalvo([], a);
  lista = alternarSalvo(lista, b);
  assert.deepEqual(lista.map((s) => s.url), [b.url, a.url]);
  assert.equal(estaSalvo(lista, a.url), true);
  lista = alternarSalvo(lista, a);
  assert.deepEqual(lista.map((s) => s.url), [b.url]);
});

test('remover pela URL mantem o resto', () => {
  assert.deepEqual(removerSalvo([a, b], a.url), [b]);
});

test('lerSalvos tolera lixo, duplicado e URL externa', () => {
  assert.deepEqual(lerSalvos(null), []);
  assert.deepEqual(lerSalvos('nao-json'), []);
  assert.deepEqual(lerSalvos('{"a":1}'), []);
  const lista = lerSalvos(JSON.stringify([
    a, a, {url: 'https://evil.example/', titulo: 'X'}, {url: '/ok/', titulo: ''}, b,
  ]));
  assert.deepEqual(lista.map((s) => s.url), [a.url, b.url]);
});

test('item invalido nao altera a lista', () => {
  assert.deepEqual(alternarSalvo([a], {url: 'https://x/', titulo: 'X'}), [a]);
});
