import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizarTamanho,
  passoTamanho,
} from '../src/components/TamanhoTexto/logica.mjs';

test('tamanhos validos passam, lixo vira o padrao 100', () => {
  assert.equal(normalizarTamanho(112), 112);
  assert.equal(normalizarTamanho('125'), 125);
  assert.equal(normalizarTamanho(null), 100);
  assert.equal(normalizarTamanho('grande'), 100);
  assert.equal(normalizarTamanho(200), 100);
});

test('aumentar e diminuir respeitam os extremos 90 e 125', () => {
  assert.equal(passoTamanho(100, 1), 112);
  assert.equal(passoTamanho(112, 1), 125);
  assert.equal(passoTamanho(125, 1), 125);
  assert.equal(passoTamanho(100, -1), 90);
  assert.equal(passoTamanho(90, -1), 90);
});
