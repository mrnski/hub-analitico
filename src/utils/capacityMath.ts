import {
  CapacityDailyRecord,
  OPERATIONS,
  OperationId,
  SITES,
  SiteId,
} from '../data/capacityData';
import {
  IntradayIntervalSimulation,
  QueueModel,
  simulateIntradayStaffing,
} from './erlang';
import { formatMonthLabel, formatShortDate } from './formatters';

export type PeriodPreset = '30d' | '90d' | '6m' | string; // string = YYYY-MM
export type Granularity = 'monthly' | 'weekly' | 'daily';

export interface CapacityFilters {
  period: PeriodPreset;
  siteId: SiteId | 'ALL';
  operationId: OperationId | 'ALL';
  granularity: Granularity;
}

export interface CapacitySummary {
  plannedVolume: number;
  actualVolume: number;
  volumeDeltaPct: number;
  avgPlannedHc: number;
  avgActualHc: number;
  avgRequiredHc: number;
  hcGap: number; // actualHc - requiredHc (negativo = déficit)
  plannedAbsPct: number;
  actualAbsPct: number;
  absDeltaPp: number;
  plannedTmaSec: number;
  actualTmaSec: number;
  tmaDeltaPct: number;
  slaTarget: number;
  actualSla: number;
  slaDeltaPp: number;
  avgOccupancyPct: number;
  avgCostPerHc: number;
  avgProductiveHours: number;
  dayCount: number;
}

export interface TimeSeriesPoint {
  bucket: string;
  label: string;
  plannedVolume: number;
  actualVolume: number;
  plannedHc: number;
  actualHc: number;
  requiredHc: number;
  actualSla: number;
  slaTarget: number;
  absPct: number;
}

export interface BreakdownRow {
  id: string;
  siteId: SiteId;
  siteName: string;
  operationId: OperationId;
  operationName: string;
  plannedVolume: number;
  actualVolume: number;
  volumeDeltaPct: number;
  avgPlannedHc: number;
  avgActualHc: number;
  avgRequiredHc: number;
  hcGap: number;
  actualAbsPct: number;
  actualTmaSec: number;
  plannedTmaSec: number;
  actualSla: number;
  slaTarget: number;
  slaDeltaPp: number;
  occupancyPct: number;
  status: 'ok' | 'warning' | 'critical';
  mainDriver: string;
}

export interface WhatIfParams {
  volumeDeltaPct: number; // -30 a +50
  tmaDeltaPct: number; // -20 a +30
  absDeltaPp: number; // -5 a +10 (pontos percentuais)
  /** Percentual de contatos resolvidos pelo bot / IA (0 a 80%) */
  aiContainmentPct: number;
  /** Acréscimo de TMA nos contatos escalados para humano (0 a +60%) */
  escalatedTmaUpliftPct: number;
  /** Modelo de fila por intervalo: Erlang A (com abandono) ou Erlang C */
  queueModel: QueueModel;
  /** Paciência média na fila em segundos (usado no Erlang A, ex.: 120s) */
  patienceSec: number;
  /** Tempo alvo de atendimento do SLA em segundos (padrão: 20s) */
  targetAnswerSec: number;
}

export interface WhatIfResult {
  simulatedVolume: number;
  aiContainedVolume: number;
  humanEscalatedVolume: number;
  simulatedTmaSec: number;
  simulatedEscalatedTmaSec: number;
  simulatedAbsPct: number;
  baselineRequiredHc: number;
  simulatedRequiredHc: number;
  peakConcurrentAgents: number;
  hcDeltaNeeded: number; // diferença vs. HC presente atual (convertido em HC escalado)
  simulatedOccupancyPct: number;
  simulatedSlaPct: number;
  simulatedAbandonPct: number;
  simulatedAsaSec: number;
  slaDeltaVsBaselinePp: number;
  monthlyCostImpactBRL: number; // custo para contratar/ajustar o delta de HC
  intraday: IntradayIntervalSimulation[];
}

/**
 * Sugere o acréscimo esperado de TMA nos contatos escalados para humano
 * assumindo que a IA retém os casos mais simples (TMA ~55% da média geral).
 */
export function suggestEscalatedTmaUpliftPct(aiContainmentPct: number): number {
  const c = Math.max(0, Math.min(0.8, aiContainmentPct / 100));
  if (c <= 0) return 0;
  const ratio = (1 - 0.55 * c) / (1 - c);
  return Math.min(60, Math.round((ratio - 1) * 100));
}

const MAX_DATE = '2026-11-28';

function subtractDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() - days);
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function filterCapacityRecords(
  records: CapacityDailyRecord[],
  filters: CapacityFilters,
): CapacityDailyRecord[] {
  let minDate = '2026-06-01';
  let exactMonth: string | null = null;

  if (filters.period === '30d') {
    minDate = subtractDays(MAX_DATE, 29);
  } else if (filters.period === '90d') {
    minDate = subtractDays(MAX_DATE, 89);
  } else if (filters.period !== '6m') {
    exactMonth = filters.period;
  }

  return records.filter((r) => {
    if (exactMonth && r.monthKey !== exactMonth) return false;
    if (!exactMonth && r.date < minDate) return false;
    if (filters.siteId !== 'ALL' && r.siteId !== filters.siteId) return false;
    if (filters.operationId !== 'ALL' && r.operationId !== filters.operationId) return false;
    return true;
  });
}

export function summarizeCapacity(records: CapacityDailyRecord[]): CapacitySummary {
  if (records.length === 0) {
    return {
      plannedVolume: 0,
      actualVolume: 0,
      volumeDeltaPct: 0,
      avgPlannedHc: 0,
      avgActualHc: 0,
      avgRequiredHc: 0,
      hcGap: 0,
      plannedAbsPct: 0,
      actualAbsPct: 0,
      absDeltaPp: 0,
      plannedTmaSec: 0,
      actualTmaSec: 0,
      tmaDeltaPct: 0,
      slaTarget: 85,
      actualSla: 0,
      slaDeltaPp: 0,
      avgOccupancyPct: 0,
      avgCostPerHc: 3850,
      avgProductiveHours: 5.35,
      dayCount: 0,
    };
  }

  // Agrupa por dia primeiro para somar HCs de diferentes sites/operações corretamente
  const uniqueDays = new Set<string>();
  let plannedVolume = 0;
  let actualVolume = 0;
  let sumPlannedHcDays = 0;
  let sumActualHcDays = 0;
  let sumRequiredHcDays = 0;
  let weightedPlannedTma = 0;
  let weightedActualTma = 0;
  let weightedPlannedAbs = 0;
  let weightedActualAbs = 0;
  let weightedSla = 0;
  let weightedSlaTarget = 0;
  let weightedOccupancy = 0;
  let weightedCost = 0;
  let weightedProdHours = 0;

  const siteCostMap = new Map(SITES.map((s) => [s.id, s.costPerHcMonthly]));
  const opProdHoursMap = new Map(OPERATIONS.map((o) => [o.id, o.productiveHoursPerDay]));

  for (const r of records) {
    uniqueDays.add(r.date);
    plannedVolume += r.plannedVolume;
    actualVolume += r.actualVolume;
    sumPlannedHcDays += r.plannedHc;
    sumActualHcDays += r.actualHc;
    sumRequiredHcDays += r.requiredHc;
    weightedPlannedTma += r.plannedTmaSec * r.plannedVolume;
    weightedActualTma += r.actualTmaSec * r.actualVolume;
    weightedPlannedAbs += r.plannedAbsRate * r.plannedHc;
    weightedActualAbs += r.actualAbsRate * r.plannedHc;
    weightedSla += r.actualSla * r.actualVolume;
    weightedSlaTarget += r.slaTarget * r.actualVolume;
    weightedOccupancy += r.occupancyRate * r.actualHc;
    weightedCost += (siteCostMap.get(r.siteId) ?? 3850) * r.actualHc;
    weightedProdHours += (opProdHoursMap.get(r.operationId) ?? 5.35) * r.actualHc;
  }

  const dayCount = Math.max(1, uniqueDays.size);
  const avgPlannedHc = sumPlannedHcDays / dayCount;
  const avgActualHc = sumActualHcDays / dayCount;
  const avgRequiredHc = sumRequiredHcDays / dayCount;
  const plannedTmaSec = plannedVolume > 0 ? weightedPlannedTma / plannedVolume : 0;
  const actualTmaSec = actualVolume > 0 ? weightedActualTma / actualVolume : 0;
  const plannedAbsPct = sumPlannedHcDays > 0 ? (weightedPlannedAbs / sumPlannedHcDays) * 100 : 0;
  const actualAbsPct = sumPlannedHcDays > 0 ? (weightedActualAbs / sumPlannedHcDays) * 100 : 0;
  const actualSla = actualVolume > 0 ? weightedSla / actualVolume : 0;
  const slaTarget = actualVolume > 0 ? weightedSlaTarget / actualVolume : 85;
  const avgOccupancyPct = sumActualHcDays > 0 ? weightedOccupancy / sumActualHcDays : 0;
  const avgCostPerHc = sumActualHcDays > 0 ? weightedCost / sumActualHcDays : 3850;
  const avgProductiveHours = sumActualHcDays > 0 ? weightedProdHours / sumActualHcDays : 5.35;

  return {
    plannedVolume,
    actualVolume,
    volumeDeltaPct: plannedVolume > 0 ? ((actualVolume - plannedVolume) / plannedVolume) * 100 : 0,
    avgPlannedHc,
    avgActualHc,
    avgRequiredHc,
    hcGap: avgActualHc - avgRequiredHc,
    plannedAbsPct,
    actualAbsPct,
    absDeltaPp: actualAbsPct - plannedAbsPct,
    plannedTmaSec,
    actualTmaSec,
    tmaDeltaPct: plannedTmaSec > 0 ? ((actualTmaSec - plannedTmaSec) / plannedTmaSec) * 100 : 0,
    slaTarget,
    actualSla,
    slaDeltaPp: actualSla - slaTarget,
    avgOccupancyPct,
    avgCostPerHc,
    avgProductiveHours,
    dayCount,
  };
}

export function buildTimeSeries(
  records: CapacityDailyRecord[],
  granularity: Granularity,
): TimeSeriesPoint[] {
  const buckets = new Map<string, CapacityDailyRecord[]>();

  for (const r of records) {
    const key =
      granularity === 'monthly' ? r.monthKey : granularity === 'weekly' ? r.weekKey : r.date;
    const arr = buckets.get(key);
    if (arr) {
      arr.push(r);
    } else {
      buckets.set(key, [r]);
    }
  }

  return Array.from(buckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([bucket, items]) => {
      const s = summarizeCapacity(items);
      const label =
        granularity === 'monthly'
          ? formatMonthLabel(bucket)
          : granularity === 'weekly'
            ? bucket.replace('2026-', '')
            : formatShortDate(bucket);

      return {
        bucket,
        label,
        plannedVolume: s.plannedVolume,
        actualVolume: s.actualVolume,
        plannedHc: Math.round(s.avgPlannedHc),
        actualHc: Math.round(s.avgActualHc),
        requiredHc: Math.round(s.avgRequiredHc),
        actualSla: Number(s.actualSla.toFixed(1)),
        slaTarget: Number(s.slaTarget.toFixed(1)),
        absPct: Number(s.actualAbsPct.toFixed(1)),
      };
    });
}

export function buildBreakdownRows(records: CapacityDailyRecord[]): BreakdownRow[] {
  const siteMap = new Map(SITES.map((s) => [s.id, s]));
  const opMap = new Map(OPERATIONS.map((o) => [o.id, o]));
  const groups = new Map<string, CapacityDailyRecord[]>();

  for (const r of records) {
    const key = `${r.siteId}::${r.operationId}`;
    const arr = groups.get(key);
    if (arr) {
      arr.push(r);
    } else {
      groups.set(key, [r]);
    }
  }

  const rows: BreakdownRow[] = [];

  for (const [key, items] of groups.entries()) {
    const [siteId, operationId] = key.split('::') as [SiteId, OperationId];
    const s = summarizeCapacity(items);
    const siteName = siteMap.get(siteId)?.name ?? siteId;
    const operationName = opMap.get(operationId)?.name ?? operationId;

    let status: 'ok' | 'warning' | 'critical' = 'ok';
    if (s.slaDeltaPp <= -4 || s.absDeltaPp >= 2.5) {
      status = 'critical';
    } else if (s.slaDeltaPp < -1 || s.absDeltaPp >= 1.2 || s.hcGap < -3) {
      status = 'warning';
    }

    // Diagnóstico automático do principal ofensor do desvio
    let mainDriver = 'Operação equilibrada dentro da meta';
    if (s.volumeDeltaPct >= 7) {
      mainDriver = `Volume +${s.volumeDeltaPct.toFixed(1)}% acima do previsto`;
    } else if (s.absDeltaPp >= 2.0) {
      mainDriver = `Absenteísmo elevado (+${s.absDeltaPp.toFixed(1)} p.p.)`;
    } else if (s.tmaDeltaPct >= 5) {
      mainDriver = `TMA acima da meta (+${s.tmaDeltaPct.toFixed(1)}%)`;
    } else if (s.hcGap < -2) {
      mainDriver = `Déficit médio de ${Math.abs(Math.round(s.hcGap))} posições`;
    }

    rows.push({
      id: key,
      siteId,
      siteName,
      operationId,
      operationName,
      plannedVolume: s.plannedVolume,
      actualVolume: s.actualVolume,
      volumeDeltaPct: Number(s.volumeDeltaPct.toFixed(1)),
      avgPlannedHc: Math.round(s.avgPlannedHc),
      avgActualHc: Math.round(s.avgActualHc),
      avgRequiredHc: Math.round(s.avgRequiredHc),
      hcGap: Math.round(s.hcGap),
      actualAbsPct: Number(s.actualAbsPct.toFixed(1)),
      actualTmaSec: Math.round(s.actualTmaSec),
      plannedTmaSec: Math.round(s.plannedTmaSec),
      actualSla: Number(s.actualSla.toFixed(1)),
      slaTarget: Number(s.slaTarget.toFixed(1)),
      slaDeltaPp: Number(s.slaDeltaPp.toFixed(1)),
      occupancyPct: Number(s.avgOccupancyPct.toFixed(1)),
      status,
      mainDriver,
    });
  }

  // Ordena por maior impacto negativo no SLA primeiro
  return rows.sort((a, b) => a.slaDeltaPp - b.slaDeltaPp);
}

/**
 * Motor do simulador interativo "E se?" (What-If) baseado em Erlang A / Erlang C
 * por intervalo de 30 minutos (curva intradia de 12h = 24 intervalos).
 *
 * Modela atendimento híbrido (IA + Humano):
 * - aiContainmentPct: % de contatos resolvidos pelo bot
 * - escalatedTmaUpliftPct: elevação de TMA nos contatos escalados (casos difíceis)
 * - queueModel: Erlang A (com abandono e paciência média) ou Erlang C (clássico)
 */
export function calculateWhatIf(summary: CapacitySummary, params: WhatIfParams): WhatIfResult {
  if (summary.actualVolume <= 0 || summary.avgPlannedHc <= 0) {
    return {
      simulatedVolume: 0,
      aiContainedVolume: 0,
      humanEscalatedVolume: 0,
      simulatedTmaSec: 0,
      simulatedEscalatedTmaSec: 0,
      simulatedAbsPct: 0,
      baselineRequiredHc: 0,
      simulatedRequiredHc: 0,
      peakConcurrentAgents: 0,
      hcDeltaNeeded: 0,
      simulatedOccupancyPct: 0,
      simulatedSlaPct: 0,
      simulatedAbandonPct: 0,
      simulatedAsaSec: 0,
      slaDeltaVsBaselinePp: 0,
      monthlyCostImpactBRL: 0,
      intraday: [],
    };
  }

  const volMultiplier = Math.max(0.1, 1 + params.volumeDeltaPct / 100);
  const tmaMultiplier = Math.max(0.2, 1 + params.tmaDeltaPct / 100);
  const simulatedAbsPct = Math.max(1, Math.min(30, summary.actualAbsPct + params.absDeltaPp));
  const aiContainmentRate = Math.max(0, Math.min(0.85, params.aiContainmentPct / 100));
  const escalatedUpliftRate = Math.max(0, Math.min(1.0, params.escalatedTmaUpliftPct / 100));

  const simulatedVolume = Math.round(summary.actualVolume * volMultiplier);
  const aiContainedVolume = Math.round(simulatedVolume * aiContainmentRate);
  const humanEscalatedVolume = Math.max(0, simulatedVolume - aiContainedVolume);
  const simulatedTmaSec = Math.round(summary.actualTmaSec * tmaMultiplier);
  const simulatedEscalatedTmaSec = Math.round(simulatedTmaSec * (1 + escalatedUpliftRate));

  const dayCount = Math.max(1, summary.dayCount);
  const baseDailyVolume = summary.actualVolume / dayCount;
  const simDailyVolume = baseDailyVolume * volMultiplier;

  // Conversão entre HC presente diário (em turnos) e posições simultâneas médias em 12h
  const OPERATING_HOURS = 12;
  const prodHours = Math.max(3, summary.avgProductiveHours || 5.35);
  const dailyToConcurrent = prodHours / OPERATING_HOURS;
  const concurrentToDaily = OPERATING_HOURS / prodHours;

  const targetSla = Math.max(0.5, Math.min(0.98, summary.slaTarget / 100));
  const targetAnswerSec = Math.max(5, params.targetAnswerSec || 20);
  const patienceSec = Math.max(20, params.patienceSec || 120);

  // HC presente disponível se o absenteísmo mudar mantendo a escala atual
  const basePresenceRate = Math.max(0.5, 1 - summary.actualAbsPct / 100);
  const simPresenceRate = Math.max(0.5, 1 - simulatedAbsPct / 100);
  const simulatedAvailablePresent = summary.avgActualHc * (simPresenceRate / basePresenceRate);

  // Baseline via mesmo motor Erlang (sem deltas e sem IA) para comparação justa
  const baseIntraday = simulateIntradayStaffing({
    dailyVolume: baseDailyVolume,
    baseAhtSec: summary.actualTmaSec,
    aiContainmentRate: 0,
    escalatedTmaUpliftRate: 0,
    availableAvgAgents: summary.avgActualHc * dailyToConcurrent,
    targetSla,
    targetAnswerSec,
    model: params.queueModel,
    patienceSec,
    maxOccupancy: 0.85,
  });

  // Cenário simulado por intervalo de 30 min
  const simIntraday = simulateIntradayStaffing({
    dailyVolume: simDailyVolume,
    baseAhtSec: simulatedTmaSec,
    aiContainmentRate,
    escalatedTmaUpliftRate: escalatedUpliftRate,
    availableAvgAgents: simulatedAvailablePresent * dailyToConcurrent,
    targetSla,
    targetAnswerSec,
    model: params.queueModel,
    patienceSec,
    maxOccupancy: 0.85,
  });

  const baselineRequiredPresent = baseIntraday.avgRequiredAgents * concurrentToDaily;
  const simulatedRequiredPresent = simIntraday.avgRequiredAgents * concurrentToDaily;

  // Diferença de HC escalado necessário para cobrir o cenário (considerando o novo absenteísmo)
  const hcDeltaPresent = simulatedRequiredPresent - simulatedAvailablePresent;
  const hcDeltaEscalado = Math.round(hcDeltaPresent / simPresenceRate);
  const monthlyCostImpactBRL = Math.round(hcDeltaEscalado * summary.avgCostPerHc);

  return {
    simulatedVolume,
    aiContainedVolume,
    humanEscalatedVolume,
    simulatedTmaSec,
    simulatedEscalatedTmaSec,
    simulatedAbsPct: Number(simulatedAbsPct.toFixed(1)),
    baselineRequiredHc: Math.round(baselineRequiredPresent),
    simulatedRequiredHc: Math.round(simulatedRequiredPresent),
    peakConcurrentAgents: simIntraday.peakRequiredAgents,
    hcDeltaNeeded: hcDeltaEscalado,
    simulatedOccupancyPct: simIntraday.weightedOccupancyPct,
    simulatedSlaPct: simIntraday.weightedSlaPct,
    simulatedAbandonPct: simIntraday.weightedAbandonPct,
    simulatedAsaSec: simIntraday.weightedAsaSec,
    slaDeltaVsBaselinePp: Number((simIntraday.weightedSlaPct - baseIntraday.weightedSlaPct).toFixed(1)),
    monthlyCostImpactBRL,
    intraday: simIntraday.intervals,
  };
}
