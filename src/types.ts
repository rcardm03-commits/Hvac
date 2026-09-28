/** Un escalón de la tarifa CFE: aplica `precio` a cada kWh dentro de (limiteAnterior, limite] */
export interface TariffBracket {
  /** Límite superior de kWh del bimestre para este escalón (ej. 150 para "básico") */
  limitKwh: number;
  /** Precio por kWh dentro de este escalón, en MXN, tal como aparece en el recibo */
  pricePerKwh: number;
}

export interface TariffConfig {
  /** Nombre libre, ej. "Doméstica 1 (sin verano)" o "1B verano" */
  name: string;
  /** Escalones ordenados de menor a mayor límite (básico, intermedio, ...) */
  brackets: TariffBracket[];
  /** Precio por kWh para todo lo que exceda el último escalón (excedente / DAC) */
  excessPricePerKwh: number;
  /** IVA en porcentaje, ej. 16 */
  ivaPercent: number;
  /** Cargo fijo adicional por periodo (alumbrado, derechos, etc.), MXN. 0 si no aplica */
  fixedChargeMxn: number;
}

export interface Meter {
  id: string;
  name: string;
  numeroServicio?: string;
  tariff: TariffConfig;
  /** Fecha ISO (yyyy-MM-dd) de inicio del ciclo bimestral actual (fecha del último corte) */
  cycleStart: string;
  /** Duración estimada del ciclo actual en días (CFE normalmente 60-61) */
  cycleLengthDays: number;
  /** Lectura acumulada del medidor al iniciar el ciclo actual (la del último recibo) */
  cycleStartReading: number;
  createdAt: string;
}

export interface Reading {
  id: string;
  meterId: string;
  /** Fecha ISO (yyyy-MM-dd) en que se tomó la lectura */
  date: string;
  /** Lectura acumulada mostrada por el medidor */
  reading: number;
  /** Consumo calculado contra la lectura/fecha anterior (kWh) */
  deltaKwh: number;
  createdAt: string;
}

export interface ClosedPeriod {
  id: string;
  meterId: string;
  periodStart: string;
  periodEnd: string;
  /** kWh reales facturados por CFE */
  realKwh: number;
  /** Costo real total facturado por CFE (MXN) */
  realCostMxn: number;
  /** Lo que la app había estimado justo antes de cerrar el periodo */
  estimatedKwh: number;
  estimatedCostMxn: number;
  createdAt: string;
}

export interface CostBreakdown {
  kwh: number;
  byBracket: { limitKwh: number; kwhInBracket: number; pricePerKwh: number; subtotal: number }[];
  excessKwh: number;
  excessSubtotal: number;
  fixedChargeMxn: number;
  subtotalBeforeIva: number;
  ivaMxn: number;
  totalMxn: number;
}
