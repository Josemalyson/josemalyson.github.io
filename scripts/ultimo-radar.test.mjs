import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseEdicao, escolherArquivo} from './ultimo-radar.mjs';

const ed = (itens) => `<RadarDia itens={${JSON.stringify(itens, null, 2)}} />`;
test('edição válida', () => {
  const r = parseEdicao(ed([{titulo:'A',url:'https://x.dev/a',cor:'vermelho'}]), '2026-12-29.mdx');
  assert.equal(r.ok, true); assert.equal(r.data, '2026-12-29'); assert.equal(r.itens.length, 1);
});
test('sem itens', () => assert.equal(parseEdicao('# nada', '2026-12-29.mdx').ok, false));
test('JSON malformado', () => assert.equal(parseEdicao('itens={[{titulo: }]}', '2026-12-29.mdx').ok, false));
test('nenhuma edição', () => { assert.equal(escolherArquivo([]), null); assert.equal(escolherArquivo(['x.md']), null); });
test('sem-cor e url null descartados, resto fica', () => {
  const r = parseEdicao(ed([
    {titulo:'A',url:null,cor:'vermelho'},
    {titulo:'B',url:'https://x.dev/b',cor:'sem-cor'},
    {titulo:'C',url:'https://x.dev/c',cor:'verde'}]), '2026-12-29.mdx');
  assert.deepEqual(r.itens.map(i=>i.titulo), ['C']);
});
test('espaçamento diferente e vírgula final', () => {
  const txt = 'itens={ [ { "titulo":"A", "url":"https://x.dev/a", "cor":"amarelo", }, ] }';
  const r = parseEdicao(txt, '2026-12-29.mdx');
  assert.equal(r.ok, true); assert.equal(r.itens[0].cor, 'amarelo');
});
