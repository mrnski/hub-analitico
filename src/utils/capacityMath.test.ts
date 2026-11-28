import { describe, expect, it } from 'vitest';
import { CAPACITY_RECORDS } from '../data/capacityData';
import {
  buildBreakdownRows,
  buildTimeSeries,
  calculateWhatIf,
  filterCapacityRecords,
  summarizeCapacity,
} from './capacityMath';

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

    const monthly = buildTimeSeries(CAPACITY_RECORDS, 'monthly');
    expect(monthly.length).toBe(6);

    const rows = buildBreakdownRows(CAPACITY_RECORDS);
    expect(rows.length).toBe(16);
  });

  it('calcula simulador What-If de forma monotônica (mais volume => mais HC e menor SLA)', () => {
    const summary = summarizeCapacity(CAPACITY_RECORDS);
    const neutral = calculateWhatIf(summary, {
      volumeDeltaPct: 0,
      tmaDeltaPct: 0,
      absDeltaPp: 0,
    });
    const highDemand = calculateWhatIf(summary, {
      volumeDeltaPct: 30,
      tmaDeltaPct: 10,
      absDeltaPp: 4,
    });
    const lowDemand = calculateWhatIf(summary, {
      volumeDeltaPct: -20,
      tmaDeltaPct: -10,
      absDeltaPp: -2,
    });

    expect(highDemand.simulatedRequiredHc).toBeGreaterThan(neutral.simulatedRequiredHc);
    expect(highDemand.hcDeltaNeeded).toBeGreaterThan(neutral.hcDeltaNeeded);
    expect(highDemand.simulatedSlaPct).toBeLessThan(neutral.simulatedSlaPct);
    expect(lowDemand.simulatedRequiredHc).toBeLessThan(neutral.simulatedRequiredHc);
    expect(lowDemand.simulatedSlaPct).toBeGreaterThanOrEqual(neutral.simulatedSlaPct);
  });

  it('lida com resumo vazio sem gerar NaN ou erro', () => {
    const empty = summarizeCapacity([]);
    const sim = calculateWhatIf(empty, { volumeDeltaPct: 20, tmaDeltaPct: 10, absDeltaPp: 3 });
    expect(sim.simulatedVolume).toBe(0);
    expect(sim.simulatedSlaPct).toBe(0);
    expect(Number.isNaN(sim.monthlyCostImpactBRL)).toBe(false);
  });
});
