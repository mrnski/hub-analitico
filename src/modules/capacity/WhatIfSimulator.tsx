import { useState } from 'react';
import {
  AlertTriangle,
  Bot,
  BookOpen,
  PhoneOff,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CapacitySummary,
  WhatIfParams,
  WhatIfResult,
  suggestEscalatedTmaUpliftPct,
} from '../../utils/capacityMath';
import { QueueModel } from '../../utils/erlang';
import {
  formatCurrencyBRL,
  formatInteger,
  formatPercent,
  formatSignedPercent,
  formatSignedPp,
  formatTma,
} from '../../utils/formatters';

interface WhatIfSimulatorProps {
  summary: CapacitySummary;
  params: WhatIfParams;
  result: WhatIfResult;
  onChange: (next: WhatIfParams) => void;
  onReset: () => void;
  onOpenDecisions?: () => void;
}

const PRESETS: { label: string; params: Partial<WhatIfParams> }[] = [
  {
    label: 'Cenário Atual',
    params: {
      volumeDeltaPct: 0,
      tmaDeltaPct: 0,
      absDeltaPp: 0,
      aiContainmentPct: 0,
      escalatedTmaUpliftPct: 0,
    },
  },
  {
    label: 'Pico +25% Vol',
    params: {
      volumeDeltaPct: 25,
      tmaDeltaPct: 5,
      absDeltaPp: 1,
      aiContainmentPct: 0,
      escalatedTmaUpliftPct: 0,
    },
  },
  {
    label: 'Crise Abs +4 p.p.',
    params: {
      volumeDeltaPct: 5,
      tmaDeltaPct: 0,
      absDeltaPp: 4,
      aiContainmentPct: 0,
      escalatedTmaUpliftPct: 0,
    },
  },
  {
    label: 'IA 40% + TMA Complexo',
    params: {
      volumeDeltaPct: 0,
      tmaDeltaPct: 0,
      absDeltaPp: 0,
      aiContainmentPct: 40,
      escalatedTmaUpliftPct: 30,
    },
  },
  {
    label: 'Pico + IA 45%',
    params: {
      volumeDeltaPct: 25,
      tmaDeltaPct: 0,
      absDeltaPp: 1,
      aiContainmentPct: 45,
      escalatedTmaUpliftPct: 35,
    },
  },
];

export function WhatIfSimulator({
  summary,
  params,
  result,
  onChange,
  onReset,
  onOpenDecisions,
}: WhatIfSimulatorProps) {
  const [autoTmaUplift, setAutoTmaUplift] = useState(true);

  const isModified =
    params.volumeDeltaPct !== 0 ||
    params.tmaDeltaPct !== 0 ||
    params.absDeltaPp !== 0 ||
    params.aiContainmentPct !== 0 ||
    params.escalatedTmaUpliftPct !== 0 ||
    params.queueModel !== 'erlangA' ||
    params.patienceSec !== 120 ||
    params.targetAnswerSec !== 20;

  const slaBelowTarget = result.simulatedSlaPct < summary.slaTarget;
  const highOccupancy = result.simulatedOccupancyPct >= 88;
  const highAbandon = params.queueModel === 'erlangA' && result.simulatedAbandonPct >= 5;
  const humanEscalationPct = Math.max(0, 100 - params.aiContainmentPct);
  const suggestedUplift = suggestEscalatedTmaUpliftPct(params.aiContainmentPct);

  const handleContainmentChange = (nextContainment: number) => {
    const nextUplift = autoTmaUplift
      ? suggestEscalatedTmaUpliftPct(nextContainment)
      : nextContainment === 0
        ? 0
        : params.escalatedTmaUpliftPct;
    onChange({
      ...params,
      aiContainmentPct: nextContainment,
      escalatedTmaUpliftPct: nextUplift,
    });
  };

  const handleUpliftManualChange = (nextUplift: number) => {
    setAutoTmaUplift(false);
    onChange({ ...params, escalatedTmaUpliftPct: nextUplift });
  };

  const handleModelChange = (queueModel: QueueModel) => {
    onChange({ ...params, queueModel });
  };

  const handleReset = () => {
    setAutoTmaUplift(true);
    onReset();
  };

  return (
    <section className="rounded-2xl border border-violet-200/90 bg-gradient-to-br from-white via-white to-violet-50/40 p-5 shadow-xs">
      {/* Cabeçalho */}
      <div className="flex flex-col justify-between gap-3 border-b border-violet-100 pb-4 md:flex-row md:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white shadow-xs">
            <SlidersHorizontal className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">
                Simulador WFM por Intervalo (Erlang A/C + IA)
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-semibold text-violet-800">
                <Sparkles className="h-3 w-3" />
                24 intervalos de 30 min
              </span>
              {onOpenDecisions && (
                <button
                  onClick={onOpenDecisions}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600 transition-colors hover:border-blue-300 hover:text-blue-700"
                >
                  <BookOpen className="h-3 w-3" />
                  Premissas &amp; Validação
                </button>
              )}
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              Dimensiona HC, SLA, abandono e custo intervalo a intervalo combinando filas{' '}
              <strong>{params.queueModel === 'erlangA' ? 'Erlang A (com abandono)' : 'Erlang C (clássico)'}</strong>{' '}
              com contenção por IA e efeito de complexidade no TMA humano.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              onClick={() => onChange({ ...params, ...preset.params })}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-violet-300 hover:bg-violet-50 hover:text-violet-800"
            >
              {preset.label}
            </button>
          ))}
          {isModified && (
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Resetar
            </button>
          )}
        </div>
      </div>

      {/* Corpo: Controles + KPIs */}
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Coluna Esquerda: Controles */}
        <div className="space-y-4 lg:col-span-5">
          {/* Seletor de Modelo de Fila */}
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-800">Motor de Fila</span>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
                <button
                  onClick={() => handleModelChange('erlangA')}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    params.queueModel === 'erlangA'
                      ? 'bg-violet-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Erlang A (Abandono)
                </button>
                <button
                  onClick={() => handleModelChange('erlangC')}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    params.queueModel === 'erlangC'
                      ? 'bg-violet-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Erlang C (Clássico)
                </button>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-500">
                  Meta de Resposta (SLA)
                </label>
                <select
                  value={params.targetAnswerSec}
                  onChange={(e) =>
                    onChange({ ...params, targetAnswerSec: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-800"
                >
                  <option value={15}>15 segundos</option>
                  <option value={20}>20 segundos (padrão)</option>
                  <option value={30}>30 segundos</option>
                  <option value={60}>60 segundos</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-medium text-slate-500">Paciência Média</span>
                  <span className="font-semibold text-slate-700 tabular-nums">
                    {params.queueModel === 'erlangA' ? `${params.patienceSec}s` : '∞ (Erlang C)'}
                  </span>
                </div>
                <input
                  type="range"
                  min={45}
                  max={300}
                  step={15}
                  disabled={params.queueModel === 'erlangC'}
                  value={params.patienceSec}
                  onChange={(e) => onChange({ ...params, patienceSec: Number(e.target.value) })}
                  className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-violet-600 disabled:cursor-not-allowed disabled:opacity-40"
                />
              </div>
            </div>
          </div>

          {/* Sliders de Demanda e Escala */}
          <div className="space-y-3.5 rounded-xl border border-slate-200 bg-white p-3.5">
            <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Demanda &amp; Escala
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">Variação de Volume Total</span>
                <span className="rounded bg-violet-100 px-2 py-0.5 font-bold text-violet-800 tabular-nums">
                  {formatSignedPercent(params.volumeDeltaPct, 0)} ({formatInteger(result.simulatedVolume)})
                </span>
              </div>
              <input
                type="range"
                min={-30}
                max={50}
                step={1}
                value={params.volumeDeltaPct}
                onChange={(e) => onChange({ ...params, volumeDeltaPct: Number(e.target.value) })}
                className="mt-1.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-violet-600"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">Variação de TMA Base</span>
                <span className="rounded bg-violet-100 px-2 py-0.5 font-bold text-violet-800 tabular-nums">
                  {formatSignedPercent(params.tmaDeltaPct, 0)} ({formatTma(result.simulatedTmaSec)})
                </span>
              </div>
              <input
                type="range"
                min={-20}
                max={30}
                step={1}
                value={params.tmaDeltaPct}
                onChange={(e) => onChange({ ...params, tmaDeltaPct: Number(e.target.value) })}
                className="mt-1.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-violet-600"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">Desvio de Absenteísmo</span>
                <span className="rounded bg-violet-100 px-2 py-0.5 font-bold text-violet-800 tabular-nums">
                  {formatSignedPp(params.absDeltaPp, 1)} ({formatPercent(result.simulatedAbsPct)})
                </span>
              </div>
              <input
                type="range"
                min={-5}
                max={10}
                step={0.5}
                value={params.absDeltaPp}
                onChange={(e) => onChange({ ...params, absDeltaPp: Number(e.target.value) })}
                className="mt-1.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-violet-600"
              />
            </div>
          </div>

          {/* Bloco Híbrido: Contenção por IA */}
          <div className="space-y-3.5 rounded-xl border border-indigo-200 bg-indigo-50/40 p-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-950">
                <Bot className="h-4 w-4 text-indigo-600" />
                Atendimento Híbrido (IA + Humano)
              </div>
              <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-800 tabular-nums">
                Escala p/ humano: {humanEscalationPct}%
              </span>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">Contenção por IA (Bot resolve)</span>
                <span className="rounded bg-indigo-600 px-2 py-0.5 font-bold text-white tabular-nums">
                  {params.aiContainmentPct}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={80}
                step={5}
                value={params.aiContainmentPct}
                onChange={(e) => handleContainmentChange(Number(e.target.value))}
                className="mt-1.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-indigo-200 accent-indigo-600"
              />
              <div className="mt-1 flex justify-between text-[11px] text-slate-500 tabular-nums">
                <span>0% (100% humano)</span>
                <span>40%</span>
                <span>80%</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">
                  Aumento de TMA nos Escalados
                </span>
                <span className="rounded bg-amber-100 px-2 py-0.5 font-bold text-amber-900 tabular-nums">
                  +{params.escalatedTmaUpliftPct}% ({formatTma(result.simulatedEscalatedTmaSec)})
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={60}
                step={5}
                disabled={params.aiContainmentPct === 0}
                value={params.escalatedTmaUpliftPct}
                onChange={(e) => handleUpliftManualChange(Number(e.target.value))}
                className="mt-1.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-indigo-200 accent-amber-600 disabled:cursor-not-allowed disabled:opacity-40"
              />
              <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                <span>Casos fáceis ficam no bot; difíceis sobem TMA humano.</span>
                {params.aiContainmentPct > 0 && params.escalatedTmaUpliftPct !== suggestedUplift && (
                  <button
                    onClick={() => {
                      setAutoTmaUplift(true);
                      onChange({ ...params, escalatedTmaUpliftPct: suggestedUplift });
                    }}
                    className="shrink-0 font-semibold text-indigo-700 underline hover:text-indigo-900"
                  >
                    Sugerido (+{suggestedUplift}%)
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Coluna Direita: Outputs */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7 content-start">
          {/* Card 1: Ajuste HC */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-medium text-slate-500">Ajuste de Headcount Escalado</div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span
                className={`text-2xl font-bold tabular-nums ${
                  result.hcDeltaNeeded > 0
                    ? 'text-rose-600'
                    : result.hcDeltaNeeded < 0
                      ? 'text-emerald-600'
                      : 'text-slate-900'
                }`}
              >
                {result.hcDeltaNeeded > 0 ? `+${result.hcDeltaNeeded}` : result.hcDeltaNeeded} HC
              </span>
              <span className="text-xs text-slate-500">
                {result.hcDeltaNeeded > 0
                  ? 'reforço necessário'
                  : result.hcDeltaNeeded < 0
                    ? 'capacidade liberada'
                    : 'equilibrado'}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
              Necessário: <strong>{formatInteger(result.simulatedRequiredHc)}</strong> presentes/dia
              (base: {formatInteger(result.baselineRequiredHc)}) • Pico:{' '}
              <strong>{formatInteger(result.peakConcurrentAgents)}</strong> simultâneos
            </p>
          </div>

          {/* Card 2: SLA */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-medium text-slate-500">
              SLA Projetado ({params.queueModel === 'erlangA' ? 'Erlang A' : 'Erlang C'})
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span
                className={`text-2xl font-bold tabular-nums ${
                  slaBelowTarget ? 'text-rose-600' : 'text-emerald-600'
                }`}
              >
                {formatPercent(result.simulatedSlaPct)}
              </span>
              <span
                className={`rounded px-1.5 py-0.5 text-xs font-semibold tabular-nums ${
                  result.slaDeltaVsBaselinePp < 0
                    ? 'bg-rose-50 text-rose-700'
                    : result.slaDeltaVsBaselinePp > 0
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-600'
                }`}
              >
                {formatSignedPp(result.slaDeltaVsBaselinePp)}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
              Meta: <strong>{formatPercent(summary.slaTarget)}</strong> em {params.targetAnswerSec}s
              • ASA médio: <strong>{result.simulatedAsaSec}s</strong>
            </p>
          </div>

          {/* Card 3: Abandono */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Abandono Projetado</span>
              {highAbandon && (
                <span className="inline-flex items-center gap-1 rounded bg-rose-50 px-1.5 py-0.5 text-[11px] font-semibold text-rose-700">
                  <PhoneOff className="h-3 w-3" />
                  Alto abandono
                </span>
              )}
            </div>
            <div
              className={`mt-1.5 text-2xl font-bold tabular-nums ${
                highAbandon ? 'text-rose-600' : 'text-slate-900'
              }`}
            >
              {params.queueModel === 'erlangA' ? formatPercent(result.simulatedAbandonPct) : '0,0%'}
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              {params.queueModel === 'erlangA'
                ? `Com paciência média de ${params.patienceSec}s na fila`
                : 'Erlang C assume paciência infinita (sem abandono)'}
            </p>
          </div>

          {/* Card 4: Ocupação */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Ocupação Efetiva</span>
              {highOccupancy && (
                <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 text-[11px] font-semibold text-amber-700">
                  <AlertTriangle className="h-3 w-3" />
                  Risco de Sobrecarga
                </span>
              )}
            </div>
            <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
              {formatPercent(result.simulatedOccupancyPct)}
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all ${
                  result.simulatedOccupancyPct >= 90
                    ? 'bg-rose-500'
                    : result.simulatedOccupancyPct >= 85
                      ? 'bg-amber-500'
                      : 'bg-violet-600'
                }`}
                style={{ width: `${Math.min(100, result.simulatedOccupancyPct)}%` }}
              />
            </div>
          </div>

          {/* Card 5: Mix IA vs Humano */}
          <div className="rounded-xl border border-indigo-200/80 bg-white p-4">
            <div className="text-xs font-medium text-slate-500">Mix de Atendimento (IA × Humano)</div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-xl font-bold text-indigo-700 tabular-nums">
                {formatInteger(result.aiContainedVolume)}
              </span>
              <span className="text-xs text-slate-400">bot</span>
              <span className="text-slate-300">/</span>
              <span className="text-xl font-bold text-slate-900 tabular-nums">
                {formatInteger(result.humanEscalatedVolume)}
              </span>
              <span className="text-xs text-slate-400">humano</span>
            </div>
            <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
              TMA efetivo humano: <strong>{formatTma(result.simulatedEscalatedTmaSec)}</strong>
              {params.escalatedTmaUpliftPct > 0
                ? ` (+${params.escalatedTmaUpliftPct}% por complexidade)`
                : ' (sem viés de seleção)'}
            </p>
          </div>

          {/* Card 6: Impacto Financeiro */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-medium text-slate-500">
              Impacto Financeiro Mensal (HC)
            </div>
            <div
              className={`mt-1.5 text-2xl font-bold tabular-nums ${
                result.monthlyCostImpactBRL > 0
                  ? 'text-rose-600'
                  : result.monthlyCostImpactBRL < 0
                    ? 'text-emerald-600'
                    : 'text-slate-900'
              }`}
            >
              {result.monthlyCostImpactBRL > 0 ? '+' : ''}
              {formatCurrencyBRL(result.monthlyCostImpactBRL)}
            </div>
            <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
              Custo unitário médio: {formatCurrencyBRL(summary.avgCostPerHc)} / HC mês
            </p>
          </div>
        </div>
      </div>

      {/* Gráfico Intradia por Intervalo (30 min) */}
      {result.intraday.length > 0 && (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4">
          <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                Curva Intradia por Intervalo de 30 min (08:00 – 19:30)
              </h4>
              <p className="text-xs text-slate-500">
                Posições simultâneas necessárias (Erlang) vs. disponíveis na escala atual e SLA
                projetado por faixa horária.
              </p>
            </div>
            <div className="text-xs text-slate-500 tabular-nums">
              Pico de demanda: <strong>{formatInteger(result.peakConcurrentAgents)}</strong> posições simultâneas
            </div>
          </div>

          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={result.intraday}
                margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  interval={1}
                />
                <YAxis
                  yAxisId="hc"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  allowDecimals={false}
                />
                <YAxis
                  yAxisId="sla"
                  orientation="right"
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    borderColor: '#e2e8f0',
                    fontSize: 12,
                  }}
                  formatter={(value: number, name: string) => {
                    if (name === 'SLA (%)') return [`${value.toFixed(1)}%`, name];
                    if (name === 'Abandono (%)') return [`${value.toFixed(1)}%`, name];
                    return [`${value} pos.`, name];
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <ReferenceLine
                  yAxisId="sla"
                  y={summary.slaTarget}
                  stroke="#10b981"
                  strokeDasharray="4 4"
                />
                <Bar
                  yAxisId="hc"
                  dataKey="requiredAgents"
                  name="Necessário (Erlang)"
                  fill="#7c3aed"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={18}
                />
                <Bar
                  yAxisId="hc"
                  dataKey="availableAgents"
                  name="Disponível (Escala)"
                  fill="#cbd5e1"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={18}
                />
                <Line
                  yAxisId="sla"
                  type="monotone"
                  dataKey="slaPct"
                  name="SLA (%)"
                  stroke="#0284c7"
                  strokeWidth={2.2}
                  dot={false}
                />
                {params.queueModel === 'erlangA' && (
                  <Line
                    yAxisId="sla"
                    type="monotone"
                    dataKey="abandonPct"
                    name="Abandono (%)"
                    stroke="#e11d48"
                    strokeWidth={1.8}
                    strokeDasharray="4 3"
                    dot={false}
                  />
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </section>
  );
}
