import { describe, expect, it } from 'vitest';
import {
  DEFAULT_INTRADAY_CURVE,
  calculateErlangA,
  calculateErlangC,
  erlangB,
  erlangCProbWait,
  findRequiredAgents,
  simulateIntradayStaffing,
} from './erlang';

describe('Motor Erlang C (tabelas de referência conhecidas)', () => {
  it('bate com valores analíticos exatos para A=1, N=2', () => {
    expect(erlangB(2, 1)).toBeCloseTo(0.2, 10);
    expect(erlangCProbWait(2, 1)).toBeCloseTo(1 / 3, 10);

    // 10 contatos em 1800s com TMA=180s => A = 1 Erlang
    const m = calculateErlangC(10, 1800, 180, 2, 20);
    expect(m.trafficErlangs).toBeCloseTo(1, 10);
    expect(m.probWait).toBeCloseTo(1 / 3, 10);
    expect(m.asaSec).toBeCloseTo(60, 10);
    expect(m.serviceLevel).toBeCloseTo(1 - (1 / 3) * Math.exp(-20 / 180), 10);
    expect(m.occupancy).toBeCloseTo(0.5, 10);
    expect(m.abandonRate).toBe(0);
  });

  it('bate com tabela clássica Erlang C: 100 chamadas / 30 min, TMA 180s (A=10), meta 80/20 => 14 agentes', () => {
    // Caso benchmark clássico de Call Centre WFM (A = 10 Erlangs, H = 180s, t = 20s)
    const m13 = calculateErlangC(100, 1800, 180, 13, 20);
    const m14 = calculateErlangC(100, 1800, 180, 14, 20);

    expect(m13.probWait).toBeCloseTo(0.28527, 4);
    expect(m13.serviceLevel).toBeCloseTo(0.7956, 4);
    expect(m13.asaSec).toBeCloseTo(17.12, 1);

    expect(m14.probWait).toBeCloseTo(0.17413, 4);
    expect(m14.serviceLevel).toBeCloseTo(0.88835, 4);
    expect(m14.asaSec).toBeCloseTo(7.84, 1);

    const req = findRequiredAgents({
      volume: 100,
      intervalSec: 1800,
      ahtSec: 180,
      targetSla: 0.8,
      targetAnswerSec: 20,
      model: 'erlangC',
    });
    expect(req.requiredAgents).toBe(14);
    expect(req.serviceLevel).toBeGreaterThanOrEqual(0.8);
  });

  it('bate com tabela clássica Erlang C para tráfego médio: A=25 Erlangs, H=300s, meta 80/20 => 30 agentes', () => {
    // 150 chamadas / 30 min, TMA 300s => A = 25 Erlangs
    const m29 = calculateErlangC(150, 1800, 300, 29, 20);
    const m30 = calculateErlangC(150, 1800, 300, 30, 20);

    expect(m29.probWait).toBeCloseTo(0.34104, 4);
    expect(m29.serviceLevel).toBeCloseTo(0.73879, 4);
    expect(m29.serviceLevel).toBeLessThan(0.8);

    expect(m30.serviceLevel).toBeGreaterThanOrEqual(0.8);
    expect(m30.probWait).toBeCloseTo(0.24989, 4);
    expect(m30.serviceLevel).toBeCloseTo(0.82094, 4);
    expect(m30.asaSec).toBeCloseTo(14.99, 1);

    const req = findRequiredAgents({
      volume: 150,
      intervalSec: 1800,
      ahtSec: 300,
      targetSla: 0.8,
      targetAnswerSec: 20,
      model: 'erlangC',
    });
    expect(req.requiredAgents).toBe(30);
  });

  it('mantém estabilidade numérica sem overflow em operações grandes (N=500, onde 500! estoura float64)', () => {
    // 4500 chamadas / 30 min, TMA 180s => A = 450 Erlangs
    const m = calculateErlangC(4500, 1800, 180, 475, 20);
    expect(Number.isFinite(m.probWait)).toBe(true);
    expect(Number.isFinite(m.serviceLevel)).toBe(true);
    expect(Number.isFinite(m.asaSec)).toBe(true);
    expect(m.probWait).toBeGreaterThan(0);
    expect(m.probWait).toBeLessThan(1);
    expect(m.serviceLevel).toBeGreaterThan(0.8);

    const req = findRequiredAgents({
      volume: 4500,
      intervalSec: 1800,
      ahtSec: 180,
      targetSla: 0.85,
      targetAnswerSec: 20,
      model: 'erlangC',
    });
    expect(req.requiredAgents).toBeGreaterThan(450);
    expect(req.serviceLevel).toBeGreaterThanOrEqual(0.85);
  });
});

describe('Motor Erlang A (M/M/N+M com abandono)', () => {
  it('converge para Erlang C quando a paciência tende ao infinito', () => {
    const c = calculateErlangC(100, 1800, 180, 14, 20);
    const a = calculateErlangA(100, 1800, 180, 14, 20, 1e6);

    expect(a.probWait).toBeCloseTo(c.probWait, 3);
    expect(a.serviceLevel).toBeCloseTo(c.serviceLevel, 3);
    expect(a.asaSec).toBeCloseTo(c.asaSec, 2);
    expect(a.occupancy).toBeCloseTo(c.occupancy, 4);
    expect(a.abandonRate).toBeLessThan(0.001);
  });

  it('permanece estável sob sobrecarga (A > N) e obedece conservação de fluxo exata', () => {
    // A = 20 Erlangs, N = 15 agentes (sobrecarga de 33%), paciência média = 90s
    const a = calculateErlangA(200, 1800, 180, 15, 20, 90);

    expect(Number.isFinite(a.asaSec)).toBe(true);
    expect(a.abandonRate).toBeGreaterThan(0.25); // mínimo teórico (20-15)/20 = 25%
    expect(a.abandonRate).toBeLessThan(0.6);
    expect(a.occupancy).toBeGreaterThan(0.9);
    expect(a.occupancy).toBeLessThanOrEqual(1);

    // Conservação de fluxo: ocupação * N = A * (1 - abandonRate)
    expect(a.occupancy * a.agents).toBeCloseTo(a.trafficErlangs * (1 - a.abandonRate), 8);
  });

  it('integração de SLA converge para (1 - abandonRate) quando targetAnswerSec é muito grande', () => {
    const a = calculateErlangA(120, 1800, 240, 16, 2000, 90);
    expect(a.serviceLevel).toBeCloseTo(1 - a.abandonRate, 3);
  });

  it('é monotônico em relação à paciência: menor paciência => mais abandono e menor ocupação', () => {
    const impatient = calculateErlangA(120, 1800, 240, 17, 20, 45);
    const patient = calculateErlangA(120, 1800, 240, 17, 20, 240);

    expect(impatient.abandonRate).toBeGreaterThan(patient.abandonRate);
    expect(impatient.asaSec).toBeLessThan(patient.asaSec);
    expect(impatient.occupancy).toBeLessThan(patient.occupancy);
  });

  it('exige menos ou igual agentes que Erlang C para a mesma meta de SLA quando há abandono', () => {
    const reqC = findRequiredAgents({
      volume: 100,
      intervalSec: 1800,
      ahtSec: 180,
      targetSla: 0.8,
      targetAnswerSec: 20,
      model: 'erlangC',
    });
    const reqA = findRequiredAgents({
      volume: 100,
      intervalSec: 1800,
      ahtSec: 180,
      targetSla: 0.8,
      targetAnswerSec: 20,
      model: 'erlangA',
      patienceSec: 90,
    });

    expect(reqA.requiredAgents).toBeLessThanOrEqual(reqC.requiredAgents);
    expect(reqA.serviceLevel).toBeGreaterThanOrEqual(0.8);
  });
});

describe('Simulação Intradia + Contenção por IA', () => {
  it('curva intradia padrão soma exatamente 1.0 em 24 intervalos de 30 min', () => {
    expect(DEFAULT_INTRADAY_CURVE.length).toBe(24);
    const sum = DEFAULT_INTRADAY_CURVE.reduce((acc, s) => acc + s.share, 0);
    expect(sum).toBeCloseTo(1, 10);
  });

  it('contenção por IA reduz HC necessário, e aumento de TMA nos escalados compensa parcialmente', () => {
    const base = simulateIntradayStaffing({
      dailyVolume: 2000,
      baseAhtSec: 360,
      aiContainmentRate: 0,
      escalatedTmaUpliftRate: 0,
      availableAvgAgents: 30,
      targetSla: 0.85,
      targetAnswerSec: 20,
      model: 'erlangA',
      patienceSec: 120,
    });

    const aiNaive = simulateIntradayStaffing({
      dailyVolume: 2000,
      baseAhtSec: 360,
      aiContainmentRate: 0.4,
      escalatedTmaUpliftRate: 0,
      availableAvgAgents: 30,
      targetSla: 0.85,
      targetAnswerSec: 20,
      model: 'erlangA',
      patienceSec: 120,
    });

    const aiRealistic = simulateIntradayStaffing({
      dailyVolume: 2000,
      baseAhtSec: 360,
      aiContainmentRate: 0.4,
      escalatedTmaUpliftRate: 0.3,
      availableAvgAgents: 30,
      targetSla: 0.85,
      targetAnswerSec: 20,
      model: 'erlangA',
      patienceSec: 120,
    });

    expect(aiNaive.avgRequiredAgents).toBeLessThan(base.avgRequiredAgents);
    expect(aiRealistic.avgRequiredAgents).toBeGreaterThan(aiNaive.avgRequiredAgents);
    expect(aiRealistic.avgRequiredAgents).toBeLessThan(base.avgRequiredAgents);
    expect(aiRealistic.aiContainedDailyVolume).toBeCloseTo(800, -1);
    expect(aiRealistic.humanDailyVolume).toBeCloseTo(1200, -1);
  });
});
