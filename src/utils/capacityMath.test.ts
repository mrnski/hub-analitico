import { describe, expect, it } from 'vitest';
import { CAPACITY_RECORDS } from '../data/capacityData';
import {
  WhatIfParams,
  buildBreakdownRows,
  buildTimeSeries,
  calculateWhatIf,
  filterCapacityRecords,
  suggestEscalatedTmaUpliftPct,
  summarizeCapacity,
} from './capacityMath';

const BASE_PARAMS: WhatIfParams = {
  volumeDeltaPct: 0,
  tmaDeltaPct: 0,
  absDeltaPp: 0,
  aiContainmentPct: 0,
  escalatedTmaUpliftPct: 0,
  queueModel: 'erlangA',
  patienceSec: 120,
  targetAnswerSec: 20,
};

describe('capacityMath', () => {
  it('gera dataset sintético consistente com 4 sites x 4 operações', () => {
    expect(CAPACITY_RECORDS.length).toBeGreaterThan(2500);
    const filtered = filterCapacityRecords(CAPACITY_RECORDS, {
      period: '30d',
      siteId: 'SPO',
      operationId: 'ALL',
      granularity: 'daily',
    });
    expect(filtered.length).toBe(30 * 4);
  });

  it('resume métricas e gera séries temporais sem NaN', () => {
    const summary = summarizeCapacity(CAPACITY_RECORDS);
    expect(summary.actualVolume).toBeGreaterThan(0);
    expect(summary.actualSla).toBeGreaterThan(50);
    expect(summary.actualSla).toBeLessThanOrEqual(99.5);
    expect(summary.avgProductiveHours).toBeGreaterThan(4.5);

    const monthly = buildTimeSeries(CAPACITY_RECORDS, 'monthly');
    expect(monthly.length).toBe(6);

    const rows = buildBreakdownRows(CAPACITY_RECORDS);
    expect(rows.length).toBe(16);
  });

  it('calcula simulador What-If via Erlang de forma monotônica (mais volume => mais HC e menor SLA)', () => {
    const summary = summarizeCapacity(CAPACITY_RECORDS);
    const neutral = calculateWhatIf(summary, BASE_PARAMS);
    const highDemand = calculateWhatIf(summary, {
      ...BASE_PARAMS,
      volumeDeltaPct: 30,
      tmaDeltaPct: 10,
      absDeltaPp: 4,
    });
    const lowDemand = calculateWhatIf(summary, {
      ...BASE_PARAMS,
      volumeDeltaPct: -20,
      tmaDeltaPct: -10,
      absDeltaPp: -2,
    });

    expect(neutral.intraday.length).toBe(24);
    expect(highDemand.simulatedRequiredHc).toBeGreaterThan(neutral.simulatedRequiredHc);
    expect(highDemand.hcDeltaNeeded).toBeGreaterThan(neutral.hcDeltaNeeded);
    expect(highDemand.simulatedSlaPct).toBeLessThan(neutral.simulatedSlaPct);
    expect(lowDemand.simulatedRequiredHc).toBeLessThan(neutral.simulatedRequiredHc);
    expect(lowDemand.simulatedSlaPct).toBeGreaterThanOrEqual(neutral.simulatedSlaPct);
  });

  it('modela contenção por IA e impacto do aumento de TMA nos contatos escalados', () => {
    const summary = summarizeCapacity(CAPACITY_RECORDS);
    const noAi = calculateWhatIf(summary, BASE_PARAMS);
    const aiNoUplift = calculateWhatIf(summary, {
      ...BASE_PARAMS,
      aiContainmentPct: 40,
      escalatedTmaUpliftPct: 0,
    });
    const aiWithUplift = calculateWhatIf(summary, {
      ...BASE_PARAMS,
      aiContainmentPct: 40,
      escalatedTmaUpliftPct: suggestEscalatedTmaUpliftPct(40),
    });

    expect(suggestEscalatedTmaUpliftPct(0)).toBe(0);
    expect(suggestEscalatedTmaUpliftPct(40)).toBe(30);

    expect(aiWithUplift.aiContainedVolume).toBeGreaterThan(0);
    expect(aiWithUplift.aiContainedVolume + aiWithUplift.humanEscalatedVolume).toBe(
      aiWithUplift.simulatedVolume,
    );
    expect(aiWithUplift.simulatedEscalatedTmaSec).toBeGreaterThan(aiWithUplift.simulatedTmaSec);
    expect(aiWithUplift.simulatedRequiredHc).toBeGreaterThan(aiNoUplift.simulatedRequiredHc);
    expect(aiWithUplift.simulatedRequiredHc).toBeLessThan(noAi.simulatedRequiredHc);
  });

  it('lida com resumo vazio sem gerar NaN ou erro', () => {
    const empty = summarizeCapacity([]);
    const sim = calculateWhatIf(empty, {
      ...BASE_PARAMS,
      volumeDeltaPct: 20,
      tmaDeltaPct: 10,
      absDeltaPp: 3,
      aiContainmentPct: 30,
    });
    expect(sim.simulatedVolume).toBe(0);
    expect(sim.simulatedSlaPct).toBe(0);
    expect(sim.intraday.length).toBe(0);
    expect(Number.isNaN(sim.monthlyCostImpactBRL)).toBe(false);
  });
});
