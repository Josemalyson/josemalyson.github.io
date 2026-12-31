import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
  progressoLeitura,
  percentualLeitura,
  criarCoalescedor,
} from '../src/components/ProgressoLeitura/logica.mjs';

test('topo da pagina = 0%', () => {
  assert.equal(percentualLeitura(0, 5000, 800), 0);
});
test('meio da rolagem = 50%', () => {
  assert.equal(percentualLeitura(2100, 5000, 800), 50);
});
test('fim da pagina = 100% e nao passa disso', () => {
  assert.equal(percentualLeitura(4200, 5000, 800), 100);
  assert.equal(percentualLeitura(99999, 5000, 800), 100);
});
test('pagina curta (sem rolagem) = 100%, nunca NaN', () => {
  assert.equal(progressoLeitura(0, 600, 800), 1);
  assert.equal(percentualLeitura(0, 0, 0), 100);
});
test('valores invalidos nao quebram', () => {
  assert.equal(progressoLeitura(Number.NaN, 5000, 800), 0);
});
test('coalescedor: 100 pedidos no mesmo quadro = 1 execucao', () => {
  let execucoes = 0;
  const fila = [];
  const pedir = criarCoalescedor(
    (cb) => fila.push(cb),
    () => {
      execucoes += 1;
    },
  );
  for (let i = 0; i < 100; i += 1) pedir();
  assert.equal(fila.length, 1);
  fila.forEach((cb) => cb());
  assert.equal(execucoes, 1);
  pedir();
  fila.slice(1).forEach((cb) => cb());
  assert.equal(execucoes, 2);
});
