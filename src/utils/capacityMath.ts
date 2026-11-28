import {
  CapacityDailyRecord,
  OPERATIONS,
  OperationId,
  SITES,
  SiteId,
} from '../data/capacityData';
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
}

export interface WhatIfResult {
  simulatedVolume: number;
  simulatedTmaSec: number;
  simulatedAbsPct: number;
  baselineRequiredHc: number;
  simulatedRequiredHc: number;
  hcDeltaNeeded: number; // diferença vs. HC presente atual
  simulatedOccupancyPct: number;
  simulatedSlaPct: number;
  slaDeltaVsBaselinePp: number;
  monthlyCostImpactBRL: number; // custo para contratar/ajustar o delta de HC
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

  const siteCostMap = new Map(SITES.map((s) => [s.id, s.costPerHcMonthly]));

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
 * Motor do simulador interativo "E se?" (What-If).
 * Calcula o impacto em HC necessário, ocupação, SLA e custo mensal
 * mantendo o HC escalado atual fixo para medir o gap real.
 */
export function calculateWhatIf(summary: CapacitySummary, params: WhatIfParams): WhatIfResult {
  if (summary.actualVolume <= 0 || summary.avgPlannedHc <= 0) {
    return {
      simulatedVolume: 0,
      simulatedTmaSec: 0,
      simulatedAbsPct: 0,
      baselineRequiredHc: 0,
      simulatedRequiredHc: 0,
      hcDeltaNeeded: 0,
      simulatedOccupancyPct: 0,
      simulatedSlaPct: 0,
      slaDeltaVsBaselinePp: 0,
      monthlyCostImpactBRL: 0,
    };
  }

  const volMultiplier = Math.max(0.1, 1 + params.volumeDeltaPct / 100);
  const tmaMultiplier = Math.max(0.2, 1 + params.tmaDeltaPct / 100);
  const simulatedAbsPct = Math.max(1, Math.min(30, summary.actualAbsPct + params.absDeltaPp));

  const simulatedVolume = Math.round(summary.actualVolume * volMultiplier);
  const simulatedTmaSec = Math.round(summary.actualTmaSec * tmaMultiplier);

  // Carga de trabalho escala proporcionalmente a Volume * TMA
  const workloadMultiplier = volMultiplier * tmaMultiplier;
  const baselineRequiredHc = Math.max(1, summary.avgRequiredHc);
  const simulatedRequiredPresent = baselineRequiredHc * workloadMultiplier;

  // HC presente disponível se o absenteísmo mudar mantendo a escala atual
  const basePresenceRate = Math.max(0.5, 1 - summary.actualAbsPct / 100);
  const simPresenceRate = Math.max(0.5, 1 - simulatedAbsPct / 100);
  const simulatedAvailablePresent = summary.avgActualHc * (simPresenceRate / basePresenceRate);

  // Diferença de HC escalado necessário para cobrir o cenário (considerando o novo absenteísmo)
  const hcDeltaPresent = simulatedRequiredPresent - simulatedAvailablePresent;
  const hcDeltaEscalado = Math.round(hcDeltaPresent / simPresenceRate);

  // Ocupação projetada com a equipe atual sob o novo cenário
  const occupancyRatio =
    (simulatedRequiredPresent / Math.max(simulatedAvailablePresent, 1)) /
    (baselineRequiredHc / Math.max(summary.avgActualHc, 1));
  const simulatedOccupancyPct = Math.max(
    35,
    Math.min(99.5, Number((summary.avgOccupancyPct * occupancyRatio).toFixed(1))),
  );

  // SLA projetado (curva de pressão de fila)
  const capacityRatio = simulatedAvailablePresent / Math.max(simulatedRequiredPresent, 1);
  let slaShift = 0;
  if (capacityRatio >= 1) {
    slaShift = Math.min(8, (capacityRatio - 1) * 26);
  } else {
    slaShift = -Math.pow((1 - capacityRatio) * 10, 1.4) * 3.6;
  }

  const simulatedSlaPct = Math.max(
    30,
    Math.min(99.2, Number((summary.slaTarget + slaShift).toFixed(1))),
  );

  const monthlyCostImpactBRL = Math.round(hcDeltaEscalado * summary.avgCostPerHc);

  return {
    simulatedVolume,
    simulatedTmaSec,
    simulatedAbsPct: Number(simulatedAbsPct.toFixed(1)),
    baselineRequiredHc: Math.round(baselineRequiredHc),
    simulatedRequiredHc: Math.round(simulatedRequiredPresent),
    hcDeltaNeeded: hcDeltaEscalado,
    simulatedOccupancyPct,
    simulatedSlaPct,
    slaDeltaVsBaselinePp: Number((simulatedSlaPct - summary.actualSla).toFixed(1)),
    monthlyCostImpactBRL,
  };
}
