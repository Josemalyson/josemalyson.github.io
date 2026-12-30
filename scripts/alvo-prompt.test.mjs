import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
  promptImplementacao,
  indiceProximoFoco,
} from '../src/components/AlvoPrompt/logica.mjs';

test('prompt PT leva a URL do alvo e os 5 passos', () => {
  const p = promptImplementacao('https://exemplo.dev/artigo');
  assert.match(p, /^Implemente o que este artigo descreve: https:\/\/exemplo\.dev\/artigo/);
  for (const n of [1, 2, 3, 4, 5]) assert.match(p, new RegExp(`^${n}\\. `, 'm'));
});

test('prompt EN leva a URL do alvo e os 5 passos', () => {
  const p = promptImplementacao('https://exemplo.dev/artigo', true);
  assert.match(p, /^Implement what this article describes: https:\/\/exemplo\.dev\/artigo/);
  for (const n of [1, 2, 3, 4, 5]) assert.match(p, new RegExp(`^${n}\\. `, 'm'));
});

test('foco fora da lista (modal recém-aberto) não escapa: Tab vai ao primeiro', () => {
  assert.equal(indiceProximoFoco(-1, 3, false), 0);
});

test('regressão: Shift+Tab logo após abrir não escapa do modal', () => {
  // Foco inicial no modal (fora da lista de focáveis): antes o
  // Shift+Tab caía na página atrás do modal.
  assert.equal(indiceProximoFoco(-1, 3, true), 2);
});

test('foco circula nas pontas e segue natural no meio', () => {
  assert.equal(indiceProximoFoco(0, 3, true), 2);
  assert.equal(indiceProximoFoco(2, 3, false), 0);
  assert.equal(indiceProximoFoco(1, 3, false), -1);
  assert.equal(indiceProximoFoco(1, 3, true), -1);
  assert.equal(indiceProximoFoco(-1, 0, false), -1);
});
