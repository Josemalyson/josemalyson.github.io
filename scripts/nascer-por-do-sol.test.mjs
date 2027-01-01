import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
  declinacaoMagnetica,
  rumoVerdadeiro,
} from '../src/components/NascerPorDoSol/logica.mjs';

// Regressão 2027-01-01: a seta laranja apontava deslocada porque o rumo
// magnético do sensor era comparado direto com o azimute verdadeiro do sol.
test('declinacao na Paraiba e forte para oeste (~-20,7 graus)', () => {
  const d = declinacaoMagnetica(-7.1665, -35.0083, new Date('2027-01-01T21:06:00Z'));
  assert.ok(Math.abs(d - -20.68) < 0.3, `declinacao ${d}`);
});

test('modelo global: declinacao muda de sinal pelo mundo', () => {
  const data = new Date('2027-01-01T00:00:00Z');
  // Seattle: leste positivo; Nova York: oeste negativo; Sydney: leste.
  assert.ok(declinacaoMagnetica(47.62, -122.35, data) > 10);
  assert.ok(declinacaoMagnetica(40.71, -74.0, data) < -10);
  assert.ok(declinacaoMagnetica(-33.87, 151.21, data) > 5);
  // Valor de teste oficial NOAA WMM2025: 80N 0E em 2025.0 = +1,28 graus.
  assert.ok(
    Math.abs(declinacaoMagnetica(80, 0, new Date('2025-01-01T00:00:00Z')) - 1.28) < 0.05,
  );
});

test('apontando para o por do sol verdadeiro (247), a seta alinha', () => {
  const d = declinacaoMagnetica(-7.1665, -35.0083, new Date('2027-01-01T21:06:00Z'));
  // Aparelho apontando para o rumo verdadeiro 247 le no sensor
  // 247 - declinacao (norte magnetico deslocado); corrigido volta a 247.
  const leituraSensor = 247 - d;
  assert.ok(Math.abs(rumoVerdadeiro(leituraSensor, d) - 247) < 0.01);
  assert.equal(rumoVerdadeiro(350, 20), 10);
  assert.equal(rumoVerdadeiro(10, -20), 350);
});
