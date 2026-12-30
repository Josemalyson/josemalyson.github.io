import {test} from 'node:test';
import assert from 'node:assert/strict';
import {itemCasaBusca, normalizar} from '../src/components/RadarDia/busca.mjs';

const item = {
  titulo: 'Avaliação de agentes com traces',
  resumo: 'Harness de evals a partir do repositório',
  url: 'https://www.langchain.com/blog/eval',
  tipo: 'experimento',
  temas: ['AI', 'evals'],
};

test('normalizar remove acento e caixa', () => {
  assert.equal(normalizar('Avaliação ÇÃ'), 'avaliacao ca');
});

test('busca vazia casa tudo', () => {
  assert.equal(itemCasaBusca(item, '  '), true);
});

test('casa título sem acento', () => {
  assert.equal(itemCasaBusca(item, 'avaliacao'), true);
});

test('casa fonte, tipo e tema', () => {
  assert.equal(itemCasaBusca(item, 'langchain'), true);
  assert.equal(itemCasaBusca(item, 'experimento'), true);
  assert.equal(itemCasaBusca(item, 'evals'), true);
});

test('termos combinam com AND entre campos', () => {
  assert.equal(itemCasaBusca(item, 'agentes langchain'), true);
  assert.equal(itemCasaBusca(item, 'agentes openai'), false);
});

test('item sem url não quebra', () => {
  assert.equal(itemCasaBusca({...item, url: null}, 'agentes'), true);
});
