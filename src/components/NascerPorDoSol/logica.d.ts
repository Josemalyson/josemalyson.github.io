export declare function normalizarRumo(graus: number): number;
export declare function declinacaoMagnetica(
  lat: number,
  lon: number,
  quando?: Date,
): number;
export declare function rumoVerdadeiro(
  rumoMagnetico: number,
  declinacao: number,
): number;
