/**
 * Correção de declinação magnética da seta de bússola (2027-01-01).
 *
 * Causa raiz do erro visto no celular: o sensor de orientação
 * (DeviceOrientation alpha / webkitCompassHeading) entrega o rumo em
 * norte MAGNÉTICO, enquanto o azimute do nascer/pôr do sol calculado
 * na página é em norte VERDADEIRO. Sem corrigir, a seta fica deslocada
 * exatamente pela declinação local (na Paraíba, ~20,7° para oeste).
 *
 * Correção automática para qualquer lugar do mundo: declinação
 * calculada no aparelho, a partir da latitude/longitude e da data,
 * pelo World Magnetic Model 2025 (WMM2025, NOAA/BGS, coeficientes
 * oficiais grau 12, válido 2025–2030), via biblioteca `magvar`
 * (MIT). Sem constante local, sem ajuste manual, sem servidor:
 * a localização continua sem sair do navegador.
 *
 * Convenção: declinação positiva = norte magnético a leste do
 * verdadeiro. Rumo verdadeiro = rumo magnético + declinação.
 */
import {magvar} from 'magvar';

export function normalizarRumo(graus) {
  return ((graus % 360) + 360) % 360;
}

/** Declinação magnética em graus (leste positivo) para o lugar e a data. */
export function declinacaoMagnetica(lat, lon, quando = new Date()) {
  return magvar(lat, lon, 0, quando);
}

/** Converte o rumo magnético do sensor para rumo verdadeiro (do mapa/sol). */
export function rumoVerdadeiro(rumoMagnetico, declinacao) {
  return normalizarRumo(rumoMagnetico + declinacao);
}
