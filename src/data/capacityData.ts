import { createSeededRng, randomRange } from './seed';

export type SiteId = 'CTB' | 'SPO' | 'BHZ' | 'REC';
export type OperationId = 'suporte' | 'retencao' | 'backoffice' | 'digital';

export interface SiteInfo {
  id: SiteId;
  name: string;
  city: string;
  region: string;
  costPerHcMonthly: number; // R$ custo médio mensal por colaborador (salário + encargos)
}

export interface OperationInfo {
  id: OperationId;
  name: string;
  channel: string;
  slaTarget: number; // % meta de SLA
  tmaTargetSec: number; // segundos
  baseVolumeDay: number;
  productiveHoursPerDay: number; // horas líquidas produtivas / HC / dia
  targetOccupancy: number; // % ocupação alvo
}

export interface CapacityDailyRecord {
  date: string; // YYYY-MM-DD
  monthKey: string; // YYYY-MM
  weekKey: string; // YYYY-Www
  siteId: SiteId;
  operationId: OperationId;
  plannedVolume: number;
  actualVolume: number;
  plannedTmaSec: number;
  actualTmaSec: number;
  plannedAbsRate: number; // 0..1 (ex: 0.055 = 5.5%)
  actualAbsRate: number; // 0..1
  plannedHc: number; // headcount escalado
  actualHc: number; // headcount presente efetivo
  requiredHc: number; // headcount necessário para o volume real na meta
  slaTarget: number; // %
  actualSla: number; // %
  occupancyRate: number; // %
}

export const SITES: SiteInfo[] = [
  { id: 'CTB', name: 'Curitiba', city: 'Curitiba / PR', region: 'Sul', costPerHcMonthly: 3850 },
  { id: 'SPO', name: 'São Paulo', city: 'São Paulo / SP', region: 'Sudeste', costPerHcMonthly: 4350 },
  { id: 'BHZ', name: 'Belo Horizonte', city: 'Belo Horizonte / MG', region: 'Sudeste', costPerHcMonthly: 3700 },
  { id: 'REC', name: 'Recife', city: 'Recife / PE', region: 'Nordeste', costPerHcMonthly: 3450 },
];

export const OPERATIONS: OperationInfo[] = [
  {
    id: 'suporte',
    name: 'Suporte Técnico',
    channel: 'Voz + Ticket',
    slaTarget: 85,
    tmaTargetSec: 460,
    baseVolumeDay: 1450,
    productiveHoursPerDay: 5.2,
    targetOccupancy: 82,
  },
  {
    id: 'retencao',
    name: 'Retenção & Fidelização',
    channel: 'Voz Especializada',
    slaTarget: 82,
    tmaTargetSec: 540,
    baseVolumeDay: 880,
    productiveHoursPerDay: 5.0,
    targetOccupancy: 80,
  },
  {
    id: 'backoffice',
    name: 'Backoffice Crítico',
    channel: 'Tratativa Assíncrona',
    slaTarget: 92,
    tmaTargetSec: 690,
    baseVolumeDay: 640,
    productiveHoursPerDay: 5.8,
    targetOccupancy: 86,
  },
  {
    id: 'digital',
    name: 'Atendimento Digital',
    channel: 'Chat + WhatsApp',
    slaTarget: 88,
    tmaTargetSec: 340,
    baseVolumeDay: 2100,
    productiveHoursPerDay: 5.4,
    targetOccupancy: 84,
  },
];

const SITE_WEIGHTS: Record<SiteId, number> = {
  SPO: 1.38,
  CTB: 1.05,
  BHZ: 0.92,
  REC: 0.85,
};

// Sazonalidade por dia da semana (0=Dom .. 6=Sáb)
const DOW_FACTOR = [0.38, 1.24, 1.18, 1.12, 1.08, 1.02, 0.56];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function getIsoWeekKey(date: Date): string {
  const temp = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = temp.getUTCDay() || 7;
  temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((temp.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${temp.getUTCFullYear()}-S${pad2(weekNo)}`;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function generateCapacityDataset(): CapacityDailyRecord[] {
  const rng = createSeededRng(20261128);
  const records: CapacityDailyRecord[] = [];

  // 6 meses fechados/em curso: 2026-06-01 até 2026-11-28 (181 dias)
  const start = new Date(Date.UTC(2026, 5, 1));
  const end = new Date(Date.UTC(2026, 10, 28));

  for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    const year = d.getUTCFullYear();
    const month = d.getUTCMonth() + 1;
    const day = d.getUTCDate();
    const dow = d.getUTCDay();
    const dateStr = `${year}-${pad2(month)}-${pad2(day)}`;
    const monthKey = `${year}-${pad2(month)}`;
    const weekKey = getIsoWeekKey(d);

    // Sazonalidade mensal (ex.: outubro com campanha comercial e novembro pré-Black Friday)
    const monthTrend: Record<number, number> = {
      6: 0.96,
      7: 1.02,
      8: 1.0,
      9: 1.04,
      10: 1.11,
      11: 1.16,
    };
    const mFactor = monthTrend[month] ?? 1.0;

    for (const site of SITES) {
      const siteWeight = SITE_WEIGHTS[site.id];

      for (const op of OPERATIONS) {
        const basePlannedVol = Math.round(
          op.baseVolumeDay * siteWeight * DOW_FACTOR[dow] * mFactor * randomRange(rng, 0.95, 1.05),
        );

        // Eventos operacionais realistas para enriquecer desvios e drill-down:
        // 1) Pico de demanda em SP no Suporte Técnico e Digital em Out/Nov
        const spSpike =
          site.id === 'SPO' && (month === 10 || month === 11) && (op.id === 'suporte' || op.id === 'digital')
            ? randomRange(rng, 1.08, 1.18)
            : 1.0;

        // 2) Alta de absenteísmo de inverno em Curitiba em Julho
        const ctbWinterAbs = site.id === 'CTB' && month === 7 ? randomRange(rng, 0.028, 0.052) : 0;

        // 3) Curva de aprendizado / TMA mais alto em Retenção no Recife em Agosto
        const recTmaDrift = site.id === 'REC' && op.id === 'retencao' && month === 8 ? randomRange(rng, 1.08, 1.16) : 1.0;

        // 4) Melhoria de eficiência em BHZ em Setembro-Novembro
        const bhzEfficiency = site.id === 'BHZ' && month >= 9 ? randomRange(rng, 0.94, 0.98) : 1.0;

        const actualVolume = Math.max(
          25,
          Math.round(basePlannedVol * spSpike * randomRange(rng, 0.92, 1.09)),
        );

        const plannedTmaSec = op.tmaTargetSec;
        const actualTmaSec = Math.round(
          plannedTmaSec * recTmaDrift * bhzEfficiency * randomRange(rng, 0.94, 1.08),
        );

        const plannedAbsRate = 0.055; // 5.5% planejado
        const actualAbsRate = clamp(
          plannedAbsRate + ctbWinterAbs + randomRange(rng, -0.018, 0.032),
          0.018,
          0.165,
        );

        // Horas de carga planejada e real
        const plannedWorkloadHours = (basePlannedVol * plannedTmaSec) / 3600;
        const actualWorkloadHours = (actualVolume * actualTmaSec) / 3600;
        const targetOccFraction = op.targetOccupancy / 100;

        // HC escalado (considerando absenteísmo planejado)
        const plannedPresentNeeded = plannedWorkloadHours / (op.productiveHoursPerDay * targetOccFraction);
        const plannedHc = Math.max(4, Math.round(plannedPresentNeeded / (1 - plannedAbsRate)));

        // HC presente efetivo = escalado * (1 - abs real) * pequena variação de aderência
        const actualHc = Math.max(
          3,
          Math.round(plannedHc * (1 - actualAbsRate) * randomRange(rng, 0.98, 1.02)),
        );

        // HC necessário para atender o volume real + TMA real na meta de ocupação
        const requiredPresent = actualWorkloadHours / (op.productiveHoursPerDay * targetOccFraction);
        const requiredHc = Math.max(3, Math.round(requiredPresent));

        // Ocupação efetiva
        const availableHours = actualHc * op.productiveHoursPerDay;
        const occupancyRate = clamp((actualWorkloadHours / Math.max(availableHours, 1)) * 100, 42, 99.5);

        // SLA derivado da relação entre capacidade disponível vs. carga real
        const capacityRatio = actualHc / Math.max(requiredHc, 1);
        let slaDelta = 0;
        if (capacityRatio >= 1) {
          slaDelta = Math.min(8, (capacityRatio - 1) * 28);
        } else {
          // Queda não linear quando falta gente (comportamento real de fila Erlang)
          slaDelta = -Math.pow((1 - capacityRatio) * 10, 1.45) * 3.8;
        }
        const actualSla = clamp(
          Number((op.slaTarget + slaDelta + randomRange(rng, -1.6, 1.6)).toFixed(1)),
          42,
          99.2,
        );

        records.push({
          date: dateStr,
          monthKey,
          weekKey,
          siteId: site.id,
          operationId: op.id,
          plannedVolume: basePlannedVol,
          actualVolume,
          plannedTmaSec,
          actualTmaSec,
          plannedAbsRate: Number(plannedAbsRate.toFixed(4)),
          actualAbsRate: Number(actualAbsRate.toFixed(4)),
          plannedHc,
          actualHc,
          requiredHc,
          slaTarget: op.slaTarget,
          actualSla,
          occupancyRate: Number(occupancyRate.toFixed(1)),
        });
      }
    }
  }

  return records;
}

export const CAPACITY_RECORDS: CapacityDailyRecord[] = generateCapacityDataset();

export const AVAILABLE_MONTHS: { key: string; label: string }[] = [
  { key: '2026-06', label: 'Jun/2026' },
  { key: '2026-07', label: 'Jul/2026' },
  { key: '2026-08', label: 'Ago/2026' },
  { key: '2026-09', label: 'Set/2026' },
  { key: '2026-10', label: 'Out/2026' },
  { key: '2026-11', label: 'Nov/2026' },
];
