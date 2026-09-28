import { CostBreakdown, TariffConfig } from '@/types';

/**
 * Tarifa doméstica CFE de ejemplo (sin verano, aprox. zona centro).
 * EDITA estos valores en la pantalla de Ajustes con los que aparecen
 * en tu último recibo: ahí es donde vive la precisión real de la simulación,
 * porque CFE ajusta estos precios mes a mes y varían por región/temporada.
 */
export const EXAMPLE_TARIFF_1: TariffConfig = {
  name: 'Doméstica 1 (ejemplo, sin verano)',
  brackets: [
    { limitKwh: 150, pricePerKwh: 0.913 },
    { limitKwh: 280, pricePerKwh: 1.099 },
  ],
  excessPricePerKwh: 3.229,
  ivaPercent: 16,
  fixedChargeMxn: 0,
};

/**
 * Calcula el costo de un consumo (kWh) dado en un bimestre según una tarifa
 * escalonada tipo CFE: cada escalón cobra su propio precio por los kWh que
 * caen dentro de su rango; lo que exceda el último escalón se cobra al
 * precio de excedente.
 */
export function computeCost(kwh: number, tariff: TariffConfig): CostBreakdown {
  const safeKwh = Math.max(0, kwh);
  let remaining = safeKwh;
  let previousLimit = 0;
  const byBracket: CostBreakdown['byBracket'] = [];

  for (const bracket of tariff.brackets) {
    const bracketSize = Math.max(0, bracket.limitKwh - previousLimit);
    const kwhInBracket = Math.min(remaining, bracketSize);
    const subtotal = kwhInBracket * bracket.pricePerKwh;
    byBracket.push({
      limitKwh: bracket.limitKwh,
      kwhInBracket,
      pricePerKwh: bracket.pricePerKwh,
      subtotal,
    });
    remaining -= kwhInBracket;
    previousLimit = bracket.limitKwh;
    if (remaining <= 0) break;
  }

  const excessKwh = Math.max(0, remaining);
  const excessSubtotal = excessKwh * tariff.excessPricePerKwh;

  const subtotalBeforeIva =
    byBracket.reduce((acc, b) => acc + b.subtotal, 0) + excessSubtotal + tariff.fixedChargeMxn;
  const ivaMxn = subtotalBeforeIva * (tariff.ivaPercent / 100);
  const totalMxn = subtotalBeforeIva + ivaMxn;

  return {
    kwh: safeKwh,
    byBracket,
    excessKwh,
    excessSubtotal,
    fixedChargeMxn: tariff.fixedChargeMxn,
    subtotalBeforeIva,
    ivaMxn,
    totalMxn,
  };
}

/** Proyecta el consumo total del ciclo con base en el consumo acumulado a la fecha. */
export function projectCycleKwh(kwhSoFar: number, daysElapsed: number, cycleLengthDays: number): number {
  if (daysElapsed <= 0) return 0;
  const dailyAvg = kwhSoFar / daysElapsed;
  return dailyAvg * cycleLengthDays;
}
