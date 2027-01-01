import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
  deveMarcarReveal,
  deveRevelar,
} from '../src/theme/reveal-logica.mjs';

// Regressao do bug de 2027-01-01: link da newsletter abria a edicao
// no mobile com os cards em branco e scroll imenso. Numeros reais
// medidos na edicao de 2026-12-31, janela 390x844: secoes de 7.401,
// 10.325, 9.184, 4.858 e 689 px; cards de ~408 px.

test('secao gigante da edicao nunca e escondida como bloco', () => {
  assert.equal(
    deveMarcarReveal({altura: 10325, topo: 8451, alturaJanela: 844}),
    false,
  );
  assert.equal(
    deveMarcarReveal({altura: 7401, topo: 1026, alturaJanela: 844}),
    false,
  );
  assert.equal(
    deveMarcarReveal({altura: 4858, topo: 28007, alturaJanela: 844}),
    false,
  );
});

test('card abaixo da dobra anima individualmente', () => {
  assert.equal(
    deveMarcarReveal({altura: 408, topo: 1200, alturaJanela: 844}),
    true,
  );
  assert.equal(
    deveMarcarReveal({altura: 689, topo: 32889, alturaJanela: 844}),
    true,
  );
});

test('conteudo ja visivel ou pequeno nao e marcado', () => {
  assert.equal(
    deveMarcarReveal({altura: 408, topo: 100, alturaJanela: 844}),
    false,
  );
  assert.equal(
    deveMarcarReveal({altura: 20, topo: 2000, alturaJanela: 844}),
    false,
  );
});

test('desktop: secao alta tambem nao vira bloco invisivel', () => {
  assert.equal(
    deveMarcarReveal({altura: 6080, topo: 5229, alturaJanela: 900}),
    false,
  );
  assert.equal(
    deveMarcarReveal({altura: 492, topo: 881, alturaJanela: 900}),
    true,
  );
});

test('valores invalidos nao marcam nada', () => {
  assert.equal(
    deveMarcarReveal({altura: Number.NaN, topo: 2000, alturaJanela: 844}),
    false,
  );
  assert.equal(deveMarcarReveal({altura: 408, topo: 2000, alturaJanela: 0}), false);
});

test('revela ao entrar e tambem se ja passou da tela', () => {
  assert.equal(deveRevelar({isIntersecting: true, bottom: 500}), true);
  assert.equal(deveRevelar({isIntersecting: false, bottom: -10}), true);
  assert.equal(deveRevelar({isIntersecting: false, bottom: 900}), false);
});
