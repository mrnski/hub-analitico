/**
 * Motor matemático de dimensionamento WFM: Erlang C (M/M/N) e Erlang A (M/M/N+M).
 *
 * Implementação numericamente estável em log-space / recorrência de Erlang B,
 * evitando overflow de fatorial mesmo para operações grandes (500+ agentes).
 *
 * Referências teóricas:
 * - Erlang C: recorrência exata via Erlang B: C(N, A) = B(N, A) / (1 - (A/N)(1 - B(N, A)))
 * - Erlang A (Palm / Garnett-Mandelbaum-Reiman): processo nascimento-morte com
 *   paciência exponencial (taxa theta = 1 / patienceSec) e integral exata de SLA.
 */

export type QueueModel = 'erlangA' | 'erlangC';

export interface IntervalQueueInput {
  /** Volume de contatos que chegam ao atendimento humano no intervalo */
  volume: number;
  /** Duração do intervalo em segundos (padrão WFM: 1800 = 30 min) */
  intervalSec: number;
  /** Tempo médio de atendimento (TMA / AHT) em segundos */
  ahtSec: number;
  /** Número de agentes logados/presentes atendendo no intervalo */
  agents: number;
  /** Tempo alvo de resposta para o SLA em segundos (ex.: 20s) */
  targetAnswerSec: number;
  /** Modelo de fila: Erlang A (com abandono) ou Erlang C (sem abandono) */
  model: QueueModel;
  /** Tempo médio de paciência na fila em segundos (usado apenas no Erlang A) */
  patienceSec?: number;
}

export interface IntervalQueueMetrics {
  /** Intensidade de tráfego em Erlangs (A = volume * ahtSec / intervalSec) */
  trafficErlangs: number;
  /** Agentes avaliados */
  agents: number;
  /** Probabilidade de o contato aguardar em fila (0..1) */
  probWait: number;
  /** Nível de serviço atingido dentro de targetAnswerSec (0..1) */
  serviceLevel: number;
  /** Tempo médio de espera na fila (ASA) em segundos (Infinity se Erlang C instável) */
  asaSec: number;
  /** Fração de contatos abandonados na fila (0..1; sempre 0 em Erlang C) */
  abandonRate: number;
  /** Ocupação efetiva dos agentes (0..1) */
  occupancy: number;
}

export interface StaffingRequirementInput {
  volume: number;
  intervalSec: number;
  ahtSec: number;
  targetSla: number; // 0..1 (ex.: 0.80)
  targetAnswerSec: number; // segundos (ex.: 20)
  model: QueueModel;
  patienceSec?: number;
  /** Teto opcional de ocupação máxima (0..1, ex.: 0.85) */
  maxOccupancy?: number;
}

export interface StaffingRequirementResult extends IntervalQueueMetrics {
  requiredAgents: number;
}

export interface IntradaySlot {
  /** Índice do intervalo (0..23) */
  index: number;
  /** Rótulo da faixa horária (ex.: "08:00") */
  label: string;
  /** Fração do volume diário neste intervalo (soma = 1.0) */
  share: number;
}

export interface IntradayIntervalSimulation {
  index: number;
  label: string;
  totalVolume: number;
  aiContainedVolume: number;
  humanVolume: number;
  requiredAgents: number;
  availableAgents: number;
  slaPct: number;
  abandonPct: number;
  occupancyPct: number;
  asaSec: number;
}

export interface IntradaySimulationSummary {
  intervals: IntradayIntervalSimulation[];
  totalDailyVolume: number;
  aiContainedDailyVolume: number;
  humanDailyVolume: number;
  /** Média de agentes necessários nos intervalos produtivos */
  avgRequiredAgents: number;
  /** Pico de agentes necessários no intervalo mais carregado */
  peakRequiredAgents: number;
  /** SLA ponderado pelo volume humano nos intervalos (0..100) */
  weightedSlaPct: number;
  /** Taxa de abandono ponderada pelo volume humano (0..100) */
  weightedAbandonPct: number;
  /** Ocupação média ponderada pelos agentes disponíveis (0..100) */
  weightedOccupancyPct: number;
  /** ASA médio ponderado pelo volume humano (segundos) */
  weightedAsaSec: number;
}

/**
 * Curva intradia padrão de 24 intervalos de 30 minutos (08:00 às 20:00).
 * Perfil bimodal típico de operações brasileiras (pico manhã 10h-11h30, vale almoço,
 * segundo pico tarde 14h30-16h30 e queda gradual até 20h).
 */
const RAW_INTRADAY_WEIGHTS: { label: string; weight: number }[] = [
  { label: '08:00', weight: 0.022 },
  { label: '08:30', weight: 0.032 },
  { label: '09:00', weight: 0.044 },
  { label: '09:30', weight: 0.053 },
  { label: '10:00', weight: 0.060 },
  { label: '10:30', weight: 0.063 },
  { label: '11:00', weight: 0.061 },
  { label: '11:30', weight: 0.054 },
  { label: '12:00', weight: 0.042 },
  { label: '12:30', weight: 0.038 },
  { label: '13:00', weight: 0.043 },
  { label: '13:30', weight: 0.049 },
  { label: '14:00', weight: 0.055 },
  { label: '14:30', weight: 0.058 },
  { label: '15:00', weight: 0.057 },
  { label: '15:30', weight: 0.054 },
  { label: '16:00', weight: 0.049 },
  { label: '16:30', weight: 0.043 },
  { label: '17:00', weight: 0.036 },
  { label: '17:30', weight: 0.028 },
  { label: '18:00', weight: 0.021 },
  { label: '18:30', weight: 0.016 },
  { label: '19:00', weight: 0.012 },
  { label: '19:30', weight: 0.010 },
];

const WEIGHT_SUM = RAW_INTRADAY_WEIGHTS.reduce((acc, s) => acc + s.weight, 0);

export const DEFAULT_INTRADAY_CURVE: IntradaySlot[] = RAW_INTRADAY_WEIGHTS.map((slot, index) => ({
  index,
  label: slot.label,
  share: slot.weight / WEIGHT_SUM,
}));

/**
 * Calcula a probabilidade de bloqueio Erlang B: B(N, A) por recorrência estável.
 * Nunca sofre overflow de fatorial mesmo para N > 10.000.
 */
export function erlangB(agents: number, trafficErlangs: number): number {
  const n = Math.max(0, Math.floor(agents));
  if (trafficErlangs <= 0) return 0;
  if (n === 0) return 1;

  let b = 1;
  for (let k = 1; k <= n; k++) {
    b = (trafficErlangs * b) / (k + trafficErlangs * b);
  }
  return b;
}

/**
 * Calcula a probabilidade de espera Erlang C: C(N, A).
 * Para rho = A / N >= 1, a fila é instável e C(N, A) = 1.
 */
export function erlangCProbWait(agents: number, trafficErlangs: number): number {
  const n = Math.floor(agents);
  if (trafficErlangs <= 0) return 0;
  if (n <= 0 || trafficErlangs >= n) return 1;

  const b = erlangB(n, trafficErlangs);
  const rho = trafficErlangs / n;
  const denom = 1 - rho * (1 - b);
  if (denom <= 0) return 1;
  return Math.max(0, Math.min(1, b / denom));
}

/**
 * Avalia métricas de fila via Erlang C clássico (sem abandono).
 */
export function calculateErlangC(
  volume: number,
  intervalSec: number,
  ahtSec: number,
  agents: number,
  targetAnswerSec: number,
): IntervalQueueMetrics {
  const n = Math.max(0, Math.floor(agents));
  const traffic = intervalSec > 0 && ahtSec > 0 && volume > 0 ? (volume * ahtSec) / intervalSec : 0;

  if (traffic <= 0) {
    return {
      trafficErlangs: 0,
      agents: n,
      probWait: 0,
      serviceLevel: 1,
      asaSec: 0,
      abandonRate: 0,
      occupancy: 0,
    };
  }

  if (n <= 0 || traffic >= n) {
    return {
      trafficErlangs: traffic,
      agents: n,
      probWait: 1,
      serviceLevel: 0,
      asaSec: Number.POSITIVE_INFINITY,
      abandonRate: 0,
      occupancy: 1,
    };
  }

  const probWait = erlangCProbWait(n, traffic);
  const surplus = n - traffic;
  const asaSec = probWait * (ahtSec / surplus);
  const sl = 1 - probWait * Math.exp((-surplus * Math.max(0, targetAnswerSec)) / ahtSec);
  const occupancy = traffic / n;

  return {
    trafficErlangs: traffic,
    agents: n,
    probWait,
    serviceLevel: Math.max(0, Math.min(1, sl)),
    asaSec,
    abandonRate: 0,
    occupancy: Math.max(0, Math.min(1, occupancy)),
  };
}

/**
 * Avalia métricas de fila via Erlang A (M/M/N+M, com abandono exponencial).
 *
 * Usa normalização em log-space para a cauda da fila (j >= 1) e a identidade exata
 * do integrando de SLA (Mandelbaum & Zeltyn) integrada via regra de Simpson composta.
 * Quando patienceSec -> Infinity, converge exatamente para Erlang C.
 */
export function calculateErlangA(
  volume: number,
  intervalSec: number,
  ahtSec: number,
  agents: number,
  targetAnswerSec: number,
  patienceSec: number,
): IntervalQueueMetrics {
  const n = Math.max(0, Math.floor(agents));
  const traffic = intervalSec > 0 && ahtSec > 0 && volume > 0 ? (volume * ahtSec) / intervalSec : 0;

  if (traffic <= 0) {
    return {
      trafficErlangs: 0,
      agents: n,
      probWait: 0,
      serviceLevel: 1,
      asaSec: 0,
      abandonRate: 0,
      occupancy: 0,
    };
  }

  if (n <= 0) {
    return {
      trafficErlangs: traffic,
      agents: 0,
      probWait: 1,
      serviceLevel: 0,
      asaSec: patienceSec,
      abandonRate: 1,
      occupancy: 0,
    };
  }

  // Se paciência não for finita ou muito grande (theta -> 0), delega para Erlang C
  if (!Number.isFinite(patienceSec) || patienceSec <= 0 || patienceSec > ahtSec * 1e6) {
    return calculateErlangC(volume, intervalSec, ahtSec, n, targetAnswerSec);
  }

  const alpha = ahtSec / patienceSec; // theta / mu
  const b = erlangB(n, traffic);

  // Razão exata S_below = sum_{k=0}^{N-1} (pi_k / pi_N) = (1 / B(N, A)) - 1
  const logOnePlusBelow = -Math.log(Math.max(b, Number.MIN_VALUE));

  // Série da fila em log-space: log(q_j) = log(pi_{N+j} / pi_N)
  // q_0 = 1, q_j = q_{j-1} * A / (N + j * alpha)
  const peakJ = traffic > n ? Math.ceil((traffic - n) / alpha) : 0;
  const maxSteps = Math.max(500, peakJ + 400);

  const logQ: number[] = [];
  let currentLogQ = 0;
  let maxLogQ = 0;

  for (let j = 1; j <= maxSteps; j++) {
    currentLogQ += Math.log(traffic) - Math.log(n + j * alpha);
    logQ.push(currentLogQ);
    if (currentLogQ > maxLogQ) {
      maxLogQ = currentLogQ;
    }
    if (j > peakJ && currentLogQ - maxLogQ < -42) {
      break;
    }
  }

  // Log-sum-exp para S_above = sum_{j>=1} q_j e W_num = sum_{j>=1} j * q_j
  let sumExpQ = 0;
  let sumExpJQ = 0;
  for (let i = 0; i < logQ.length; i++) {
    const w = Math.exp(logQ[i] - maxLogQ);
    sumExpQ += w;
    sumExpJQ += (i + 1) * w;
  }

  const logSAbove = sumExpQ > 0 ? maxLogQ + Math.log(sumExpQ) : Number.NEGATIVE_INFINITY;
  const logSumJQ = sumExpJQ > 0 ? maxLogQ + Math.log(sumExpJQ) : Number.NEGATIVE_INFINITY;

  // Total Z = (1 + S_below) + S_above em log-space
  const maxTermZ = Math.max(logOnePlusBelow, logSAbove);
  const logZ =
    maxTermZ +
    Math.log(Math.exp(logOnePlusBelow - maxTermZ) + Math.exp(logSAbove - maxTermZ));

  const logPiN = -logZ;

  // P_w = (1 + S_above) / Z
  const maxTermPw = Math.max(0, logSAbove);
  const logOnePlusAbove =
    maxTermPw + Math.log(Math.exp(-maxTermPw) + Math.exp(logSAbove - maxTermPw));
  const probWait = Math.max(0, Math.min(1, Math.exp(logOnePlusAbove - logZ)));

  // L_q = sum_{j>=1} j * pi_{N+j} = exp(logSumJQ - logZ)
  const lq = Number.isFinite(logSumJQ) ? Math.exp(logSumJQ - logZ) : 0;

  // Conservação de fluxo exata: P_ab = (theta * L_q) / lambda = (alpha * L_q) / A
  const abandonRate = Math.max(0, Math.min(1, (alpha * lq) / traffic));

  // Ocupação efetiva: tráfego atendido / N
  const occupancy = Math.max(0, Math.min(1, (traffic * (1 - abandonRate)) / n));

  // Tempo médio na fila (Little): W_q = L_q / lambda = (L_q * ahtSec) / A
  const asaSec = (lq * ahtSec) / traffic;

  // Nível de serviço exato: P(atendido em <= targetAnswerSec)
  // SL(t) = (1 - P_w) + pi_N * N * mu * integral_0^t exp(-(N*mu + theta)*u + (lambda/theta)*(1 - exp(-theta*u))) du
  const t = Math.max(0, targetAnswerSec);
  let servedWithinTarget = 1 - probWait;

  if (t > 0 && probWait > 0) {
    const mu = 1 / ahtSec;
    const lambda = traffic * mu;
    const theta = 1 / patienceSec;
    const logPrefactor = logPiN + Math.log(n * mu);

    const evalIntegrand = (u: number): number => {
      // (1 - exp(-theta * u)) / theta via -expm1(-theta * u) / theta para estabilidade numérica
      const expTerm = -Math.expm1(-theta * u) / theta;
      const exponent = logPrefactor - (n * mu + theta) * u + lambda * expTerm;
      return exponent < -700 ? 0 : Math.exp(exponent);
    };

    // Regra de Simpson adaptativa em [0, t]: garante precisão alta tanto para t=20s
    // quanto para janelas longas onde o integrando decai rápido perto de u=0.
    const adaptiveSimpson = (
      a: number,
      b: number,
      fa: number,
      fm: number,
      fb: number,
      whole: number,
      tol: number,
      depth: number,
    ): number => {
      const m = (a + b) / 2;
      const lm = (a + m) / 2;
      const rm = (m + b) / 2;
      const flm = evalIntegrand(lm);
      const frm = evalIntegrand(rm);
      const left = ((m - a) / 6) * (fa + 4 * flm + fm);
      const right = ((b - m) / 6) * (fm + 4 * frm + fb);
      const delta = left + right - whole;
      if (depth <= 0 || Math.abs(delta) <= 15 * tol) {
        return left + right + delta / 15;
      }
      return (
        adaptiveSimpson(a, m, fa, flm, fm, left, tol / 2, depth - 1) +
        adaptiveSimpson(m, b, fm, frm, fb, right, tol / 2, depth - 1)
      );
    };

    const f0 = evalIntegrand(0);
    const fm = evalIntegrand(t / 2);
    const ft = evalIntegrand(t);
    const whole = (t / 6) * (f0 + 4 * fm + ft);
    const integral = adaptiveSimpson(0, t, f0, fm, ft, whole, 1e-9, 14);
    servedWithinTarget += integral;
  }

  // Limita pela fração máxima que não abandona
  const serviceLevel = Math.max(0, Math.min(1 - abandonRate, servedWithinTarget));

  return {
    trafficErlangs: traffic,
    agents: n,
    probWait,
    serviceLevel,
    asaSec,
    abandonRate,
    occupancy,
  };
}

/**
 * Despacha para Erlang A ou Erlang C conforme o modelo escolhido.
 */
export function calculateIntervalQueue(input: IntervalQueueInput): IntervalQueueMetrics {
  if (input.model === 'erlangC') {
    return calculateErlangC(
      input.volume,
      input.intervalSec,
      input.ahtSec,
      input.agents,
      input.targetAnswerSec,
    );
  }
  return calculateErlangA(
    input.volume,
    input.intervalSec,
    input.ahtSec,
    input.agents,
    input.targetAnswerSec,
    input.patienceSec ?? 120,
  );
}

/**
 * Encontra o menor número inteiro de agentes que atinge targetSla (e opcionalmente
 * respeita maxOccupancy) no intervalo informado.
 */
export function findRequiredAgents(input: StaffingRequirementInput): StaffingRequirementResult {
  const traffic =
    input.intervalSec > 0 && input.ahtSec > 0 && input.volume > 0
      ? (input.volume * input.ahtSec) / input.intervalSec
      : 0;

  if (traffic <= 0) {
    return {
      requiredAgents: 0,
      trafficErlangs: 0,
      agents: 0,
      probWait: 0,
      serviceLevel: 1,
      asaSec: 0,
      abandonRate: 0,
      occupancy: 0,
    };
  }

  const maxOcc = input.maxOccupancy && input.maxOccupancy > 0 ? input.maxOccupancy : 1;
  const minByOccupancy = Math.ceil(traffic / maxOcc);

  // Chute inicial inferior: em Erlang C exige N > A; em Erlang A pode ser <= A se SLA for baixo
  let low = input.model === 'erlangC' ? Math.max(1, Math.floor(traffic) + 1) : 1;
  if (input.maxOccupancy && input.maxOccupancy < 1) {
    low = Math.max(low, minByOccupancy);
  }

  const meetsTarget = (n: number): IntervalQueueMetrics | null => {
    const m = calculateIntervalQueue({
      volume: input.volume,
      intervalSec: input.intervalSec,
      ahtSec: input.ahtSec,
      agents: n,
      targetAnswerSec: input.targetAnswerSec,
      model: input.model,
      patienceSec: input.patienceSec,
    });
    if (m.serviceLevel + 1e-9 >= input.targetSla && m.occupancy <= maxOcc + 1e-9) {
      return m;
    }
    return null;
  };

  // Busca exponencial para encontrar limite superior seguro
  let high = Math.max(low, Math.ceil(traffic + Math.sqrt(traffic) * 2 + 2));
  let highMetrics = meetsTarget(high);
  while (!highMetrics && high < 50_000) {
    low = high + 1;
    high = Math.min(50_000, Math.ceil(high * 1.5) + 2);
    highMetrics = meetsTarget(high);
  }

  if (!highMetrics) {
    const fallback = calculateIntervalQueue({
      volume: input.volume,
      intervalSec: input.intervalSec,
      ahtSec: input.ahtSec,
      agents: high,
      targetAnswerSec: input.targetAnswerSec,
      model: input.model,
      patienceSec: input.patienceSec,
    });
    return { requiredAgents: high, ...fallback };
  }

  // Busca binária para encontrar o menor N exato
  let bestN = high;
  let bestMetrics = highMetrics;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const m = meetsTarget(mid);
    if (m) {
      bestN = mid;
      bestMetrics = m;
      high = mid - 1;
    } else {
      low = mid + 1;
    }
  }

  return {
    requiredAgents: bestN,
    ...bestMetrics,
  };
}

export interface IntradaySimulationInput {
  /** Volume total diário (antes da contenção por IA) */
  dailyVolume: number;
  /** TMA base em segundos (antes do efeito de complexidade da IA) */
  baseAhtSec: number;
  /** Taxa de contenção por IA (0..1, ex.: 0.35 = 35% resolvido pelo bot) */
  aiContainmentRate: number;
  /** Acréscimo percentual de TMA nos contatos escalados para humano (ex.: 0.25 = +25%) */
  escalatedTmaUpliftRate: number;
  /** Média de agentes humanos presentes disponíveis ao longo do dia */
  availableAvgAgents: number;
  /** Meta de SLA (0..1, ex.: 0.85) */
  targetSla: number;
  /** Tempo alvo de atendimento (segundos, ex.: 20) */
  targetAnswerSec: number;
  /** Modelo de fila */
  model: QueueModel;
  /** Paciência média na fila em segundos (Erlang A) */
  patienceSec: number;
  /** Teto de ocupação para dimensionamento (ex.: 0.85) */
  maxOccupancy?: number;
  /** Curva intradia (padrão: 24 intervalos de 30 min) */
  curve?: IntradaySlot[];
}

/**
 * Simula um dia inteiro intervalo a intervalo (padrão: 24 x 30 min = 12h),
 * aplicando contenção por IA, elevação de TMA nos contatos escalados e
 * avaliando dimensionamento (requiredAgents) + desempenho da equipe atual
 * (SLA, abandono, ocupação, ASA) via Erlang A ou Erlang C.
 */
export function simulateIntradayStaffing(
  input: IntradaySimulationInput,
): IntradaySimulationSummary {
  const curve = input.curve ?? DEFAULT_INTRADAY_CURVE;
  const intervalSec = 1800; // 30 minutos
  const containment = Math.max(0, Math.min(0.95, input.aiContainmentRate));
  const escalatedAhtSec = Math.max(30, input.baseAhtSec * (1 + input.escalatedTmaUpliftRate));

  // Distribui os agentes presentes disponíveis seguindo o formato da curva (escala aderente)
  const meanShare = 1 / curve.length;

  const intervals: IntradayIntervalSimulation[] = [];
  let sumRequired = 0;
  let peakRequired = 0;
  let totalHumanVol = 0;
  let totalAiVol = 0;
  let weightedSlaNum = 0;
  let weightedAbandonNum = 0;
  let weightedAsaNum = 0;
  let weightedOccNum = 0;
  let totalAgentSlots = 0;

  for (const slot of curve) {
    const slotTotalVol = input.dailyVolume * slot.share;
    const slotAiVol = slotTotalVol * containment;
    const slotHumanVol = slotTotalVol - slotAiVol;

    // Agentes disponíveis no intervalo proporcional à curva de escala (mínimo 1 se há volume)
    const rawAvailable = input.availableAvgAgents * (slot.share / meanShare);
    const availableAgents =
      slotHumanVol > 0 ? Math.max(1, Math.round(rawAvailable)) : Math.round(rawAvailable);

    const req = findRequiredAgents({
      volume: slotHumanVol,
      intervalSec,
      ahtSec: escalatedAhtSec,
      targetSla: input.targetSla,
      targetAnswerSec: input.targetAnswerSec,
      model: input.model,
      patienceSec: input.patienceSec,
      maxOccupancy: input.maxOccupancy,
    });

    const perf = calculateIntervalQueue({
      volume: slotHumanVol,
      intervalSec,
      ahtSec: escalatedAhtSec,
      agents: availableAgents,
      targetAnswerSec: input.targetAnswerSec,
      model: input.model,
      patienceSec: input.patienceSec,
    });

    const asaFinite = Number.isFinite(perf.asaSec) ? perf.asaSec : Math.min(600, input.patienceSec * 2);

    intervals.push({
      index: slot.index,
      label: slot.label,
      totalVolume: Math.round(slotTotalVol),
      aiContainedVolume: Math.round(slotAiVol),
      humanVolume: Math.round(slotHumanVol),
      requiredAgents: req.requiredAgents,
      availableAgents,
      slaPct: Number((perf.serviceLevel * 100).toFixed(1)),
      abandonPct: Number((perf.abandonRate * 100).toFixed(1)),
      occupancyPct: Number((perf.occupancy * 100).toFixed(1)),
      asaSec: Math.round(asaFinite),
    });

    sumRequired += req.requiredAgents;
    if (req.requiredAgents > peakRequired) peakRequired = req.requiredAgents;
    totalHumanVol += slotHumanVol;
    totalAiVol += slotAiVol;
    weightedSlaNum += perf.serviceLevel * slotHumanVol;
    weightedAbandonNum += perf.abandonRate * slotHumanVol;
    weightedAsaNum += asaFinite * slotHumanVol;
    weightedOccNum += perf.occupancy * availableAgents;
    totalAgentSlots += availableAgents;
  }

  return {
    intervals,
    totalDailyVolume: Math.round(input.dailyVolume),
    aiContainedDailyVolume: Math.round(totalAiVol),
    humanDailyVolume: Math.round(totalHumanVol),
    avgRequiredAgents: curve.length > 0 ? sumRequired / curve.length : 0,
    peakRequiredAgents: peakRequired,
    weightedSlaPct:
      totalHumanVol > 0 ? Number(((weightedSlaNum / totalHumanVol) * 100).toFixed(1)) : 100,
    weightedAbandonPct:
      totalHumanVol > 0 ? Number(((weightedAbandonNum / totalHumanVol) * 100).toFixed(1)) : 0,
    weightedOccupancyPct:
      totalAgentSlots > 0 ? Number(((weightedOccNum / totalAgentSlots) * 100).toFixed(1)) : 0,
    weightedAsaSec: totalHumanVol > 0 ? Math.round(weightedAsaNum / totalHumanVol) : 0,
  };
}
