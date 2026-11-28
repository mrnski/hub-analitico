import { createSeededRng, randomRange } from './seed';

export const SHOWCASE_MONTHS = [
  { key: '2026-06', label: 'Jun/26' },
  { key: '2026-07', label: 'Jul/26' },
  { key: '2026-08', label: 'Ago/26' },
  { key: '2026-09', label: 'Set/26' },
  { key: '2026-10', label: 'Out/26' },
  { key: '2026-11', label: 'Nov/26' },
];

// ============================================================================
// 1. LOGÍSTICA
// ============================================================================
export interface LogisticsRecord {
  monthKey: string;
  monthLabel: string;
  cdId: 'CD-CTB' | 'CD-SPO' | 'CD-BHZ' | 'CD-REC';
  cdName: string;
  routeName: string;
  deliveries: number;
  onTimeDeliveries: number;
  otifTarget: number;
  avgLeadTimeDays: number;
  targetLeadTimeDays: number;
  cdOccupancyPct: number;
  delayReason: string;
}

const CDS: {
  id: LogisticsRecord['cdId'];
  name: string;
  route: string;
  baseVol: number;
  targetLt: number;
  baseOcc: number;
}[] = [
  { id: 'CD-SPO', name: 'CD São Paulo', route: 'Grande SP + Interior', baseVol: 4850, targetLt: 2.0, baseOcc: 87 },
  { id: 'CD-CTB', name: 'CD Curitiba', route: 'Região Sul (PR/SC/RS)', baseVol: 3100, targetLt: 2.4, baseOcc: 79 },
  { id: 'CD-BHZ', name: 'CD Belo Horizonte', route: 'MG + Centro-Oeste', baseVol: 2650, targetLt: 2.8, baseOcc: 74 },
  { id: 'CD-REC', name: 'CD Recife', route: 'Capitais Nordeste', baseVol: 2200, targetLt: 3.2, baseOcc: 82 },
];

function generateLogisticsData(): LogisticsRecord[] {
  const rng = createSeededRng(20260201);
  const rows: LogisticsRecord[] = [];

  for (const m of SHOWCASE_MONTHS) {
    const isPeak = m.key === '2026-10' || m.key === '2026-11';
    for (const cd of CDS) {
      const deliveries = Math.round(cd.baseVol * (isPeak ? 1.16 : 1.0) * randomRange(rng, 0.94, 1.07));
      const spPressure = cd.id === 'CD-SPO' && isPeak ? -0.048 : 0;
      const recRain = cd.id === 'CD-REC' && m.key === '2026-07' ? -0.036 : 0;
      const otifRate = Math.max(0.84, Math.min(0.985, 0.948 + spPressure + recRain + randomRange(rng, -0.022, 0.02)));
      const onTimeDeliveries = Math.round(deliveries * otifRate);
      const avgLeadTimeDays = Number(
        (cd.targetLt + (otifRate < 0.92 ? randomRange(rng, 0.4, 0.9) : randomRange(rng, -0.2, 0.25))).toFixed(1),
      );
      const cdOccupancyPct = Number(
        Math.min(98, Math.max(58, cd.baseOcc + (isPeak ? 7 : 0) + randomRange(rng, -4, 4))).toFixed(1),
      );

      let delayReason = 'Fluxo dentro do SLA contratado';
      if (otifRate < 0.91) {
        delayReason = cd.id === 'CD-SPO' ? 'Saturação de doca em pico sazonal' : 'Restrição malha rodoviária / clima';
      } else if (otifRate < 0.94) {
        delayReason = 'Atraso pontual em coleta last-mile';
      }

      rows.push({
        monthKey: m.key,
        monthLabel: m.label,
        cdId: cd.id,
        cdName: cd.name,
        routeName: cd.route,
        deliveries,
        onTimeDeliveries,
        otifTarget: 94,
        avgLeadTimeDays,
        targetLeadTimeDays: cd.targetLt,
        cdOccupancyPct,
        delayReason,
      });
    }
  }
  return rows;
}

export const LOGISTICS_RECORDS: LogisticsRecord[] = generateLogisticsData();

// ============================================================================
// 2. FINANCEIRO
// ============================================================================
export interface FinanceRecord {
  monthKey: string;
  monthLabel: string;
  costCenterId: 'ops' | 'tech' | 'log' | 'com' | 'adm';
  costCenterName: string;
  budgetBRL: number;
  actualBRL: number;
  driverNote: string;
}

const COST_CENTERS: { id: FinanceRecord['costCenterId']; name: string; baseBudget: number }[] = [
  { id: 'ops', name: 'Operações & Atendimento', baseBudget: 1850000 },
  { id: 'log', name: 'Logística & Fretes', baseBudget: 940000 },
  { id: 'tech', name: 'Tecnologia & Cloud', baseBudget: 460000 },
  { id: 'com', name: 'Comercial & Marketing', baseBudget: 520000 },
  { id: 'adm', name: 'Pessoas & Corporativo', baseBudget: 380000 },
];

function generateFinanceData(): FinanceRecord[] {
  const rng = createSeededRng(20260302);
  const rows: FinanceRecord[] = [];

  for (const m of SHOWCASE_MONTHS) {
    const isPeak = m.key === '2026-10' || m.key === '2026-11';
    for (const cc of COST_CENTERS) {
      const budgetBRL = Math.round(cc.baseBudget * (isPeak && (cc.id === 'ops' || cc.id === 'log') ? 1.08 : 1.0));
      let drift = randomRange(rng, -0.035, 0.045);
      if (cc.id === 'log' && isPeak) drift = randomRange(rng, 0.06, 0.11);
      if (cc.id === 'tech') drift = randomRange(rng, -0.05, 0.01); // economia com ferramentas internas
      if (cc.id === 'ops' && m.key === '2026-11') drift = randomRange(rng, 0.04, 0.08);

      const actualBRL = Math.round(budgetBRL * (1 + drift));
      let driverNote = 'Execução aderente ao orçamento';
      if (drift > 0.05) {
        driverNote = cc.id === 'log' ? 'Frete spot adicional em pico' : 'Horas extras para cobertura de demanda';
      } else if (drift < -0.025) {
        driverNote = cc.id === 'tech' ? 'Ganho com ferramentas internas (sem custo externo)' : 'Otimização de contratos fixos';
      }

      rows.push({
        monthKey: m.key,
        monthLabel: m.label,
        costCenterId: cc.id,
        costCenterName: cc.name,
        budgetBRL,
        actualBRL,
        driverNote,
      });
    }
  }
  return rows;
}

export const FINANCE_RECORDS: FinanceRecord[] = generateFinanceData();

// ============================================================================
// 3. COMERCIAL
// ============================================================================
export interface CommercialRecord {
  monthKey: string;
  monthLabel: string;
  regionId: 'SUL' | 'SP' | 'MG' | 'NE';
  regionName: string;
  leads: number;
  dealsClosed: number;
  conversionPct: number;
  avgTicketBRL: number;
  targetRevenueBRL: number;
  actualRevenueBRL: number;
}

const REGIONS: {
  id: CommercialRecord['regionId'];
  name: string;
  baseLeads: number;
  baseConv: number;
  baseTicket: number;
}[] = [
  { id: 'SP', name: 'Regional São Paulo', baseLeads: 1420, baseConv: 16.5, baseTicket: 8400 },
  { id: 'SUL', name: 'Regional Sul', baseLeads: 980, baseConv: 18.2, baseTicket: 7600 },
  { id: 'MG', name: 'Regional Minas Gerais', baseLeads: 760, baseConv: 15.4, baseTicket: 7100 },
  { id: 'NE', name: 'Regional Nordeste', baseLeads: 840, baseConv: 14.8, baseTicket: 6500 },
];

function generateCommercialData(): CommercialRecord[] {
  const rng = createSeededRng(20260403);
  const rows: CommercialRecord[] = [];

  for (const m of SHOWCASE_MONTHS) {
    const mBoost = m.key === '2026-11' ? 1.18 : m.key === '2026-10' ? 1.09 : 1.0;
    for (const reg of REGIONS) {
      const leads = Math.round(reg.baseLeads * mBoost * randomRange(rng, 0.93, 1.08));
      const conversionPct = Number(
        Math.max(10, Math.min(24, reg.baseConv + randomRange(rng, -2.2, 2.4))).toFixed(1),
      );
      const dealsClosed = Math.round((leads * conversionPct) / 100);
      const avgTicketBRL = Math.round(reg.baseTicket * randomRange(rng, 0.93, 1.09));
      const actualRevenueBRL = dealsClosed * avgTicketBRL;
      const targetRevenueBRL = Math.round(
        reg.baseLeads * mBoost * (reg.baseConv / 100) * reg.baseTicket * 1.02,
      );

      rows.push({
        monthKey: m.key,
        monthLabel: m.label,
        regionId: reg.id,
        regionName: reg.name,
        leads,
        dealsClosed,
        conversionPct,
        avgTicketBRL,
        targetRevenueBRL,
        actualRevenueBRL,
      });
    }
  }
  return rows;
}

export const COMMERCIAL_RECORDS: CommercialRecord[] = generateCommercialData();

// ============================================================================
// 4. RH / PESSOAS
// ============================================================================
export interface HrRecord {
  monthKey: string;
  monthLabel: string;
  siteId: 'CTB' | 'SPO' | 'BHZ' | 'REC';
  siteName: string;
  area: 'Operações' | 'Logística' | 'Comercial' | 'Corporativo';
  activeHc: number;
  openPositions: number;
  absPct: number;
  voluntaryTurnoverPct: number;
  involuntaryTurnoverPct: number;
  avgTenureMonths: number;
  shiftMorning: number;
  shiftAfternoon: number;
  shiftNight: number;
  shiftAdmin: number;
}

const HR_SITES: { id: HrRecord['siteId']; name: string; mult: number }[] = [
  { id: 'SPO', name: 'São Paulo', mult: 1.35 },
  { id: 'CTB', name: 'Curitiba', mult: 1.05 },
  { id: 'BHZ', name: 'Belo Horizonte', mult: 0.9 },
  { id: 'REC', name: 'Recife', mult: 0.85 },
];

const HR_AREAS: { name: HrRecord['area']; baseHc: number; baseTurnover: number }[] = [
  { name: 'Operações', baseHc: 165, baseTurnover: 3.4 },
  { name: 'Logística', baseHc: 52, baseTurnover: 2.6 },
  { name: 'Comercial', baseHc: 34, baseTurnover: 2.9 },
  { name: 'Corporativo', baseHc: 24, baseTurnover: 1.1 },
];

function generateHrData(): HrRecord[] {
  const rng = createSeededRng(20260504);
  const rows: HrRecord[] = [];

  for (const m of SHOWCASE_MONTHS) {
    for (const site of HR_SITES) {
      for (const area of HR_AREAS) {
        const activeHc = Math.round(area.baseHc * site.mult * randomRange(rng, 0.96, 1.05));
        const openPositions = Math.max(0, Math.round(activeHc * randomRange(rng, 0.01, 0.07)));
        const winterBump = site.id === 'CTB' && m.key === '2026-07' ? 2.4 : 0;
        const absPct = Number(
          Math.max(1.8, (area.name === 'Corporativo' ? 2.4 : 5.4) + winterBump + randomRange(rng, -1.1, 1.8)).toFixed(1),
        );
        const voluntaryTurnoverPct = Number(
          Math.max(0.4, area.baseTurnover * 0.62 + randomRange(rng, -0.6, 1.0)).toFixed(1),
        );
        const involuntaryTurnoverPct = Number(
          Math.max(0.3, area.baseTurnover * 0.38 + randomRange(rng, -0.4, 0.7)).toFixed(1),
        );
        const avgTenureMonths = Number(
          (area.name === 'Corporativo' ? 32 : area.name === 'Comercial' ? 21 : 15.5 + randomRange(rng, -2.5, 4.5)).toFixed(1),
        );

        const isAdminArea = area.name === 'Corporativo' || area.name === 'Comercial';
        const shiftAdmin = isAdminArea ? activeHc : Math.round(activeHc * 0.12);
        const remaining = activeHc - shiftAdmin;
        const shiftMorning = Math.round(remaining * 0.44);
        const shiftAfternoon = Math.round(remaining * 0.41);
        const shiftNight = Math.max(0, remaining - shiftMorning - shiftAfternoon);

        rows.push({
          monthKey: m.key,
          monthLabel: m.label,
          siteId: site.id,
          siteName: site.name,
          area: area.name,
          activeHc,
          openPositions,
          absPct,
          voluntaryTurnoverPct,
          involuntaryTurnoverPct,
          avgTenureMonths,
          shiftMorning,
          shiftAfternoon,
          shiftNight,
          shiftAdmin,
        });
      }
    }
  }
  return rows;
}

export const HR_RECORDS: HrRecord[] = generateHrData();
