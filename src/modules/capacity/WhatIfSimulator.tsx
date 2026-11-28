import { RotateCcw, SlidersHorizontal, Sparkles, AlertTriangle } from 'lucide-react';
import { CapacitySummary, WhatIfParams, WhatIfResult } from '../../utils/capacityMath';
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
}

const PRESETS: { label: string; params: WhatIfParams }[] = [
  { label: 'Cenário Atual', params: { volumeDeltaPct: 0, tmaDeltaPct: 0, absDeltaPp: 0 } },
  { label: 'Pico +25% Vol', params: { volumeDeltaPct: 25, tmaDeltaPct: 5, absDeltaPp: 1 } },
  { label: 'Crise Abs +4 p.p.', params: { volumeDeltaPct: 5, tmaDeltaPct: 0, absDeltaPp: 4 } },
  { label: 'Ganho Eficiência', params: { volumeDeltaPct: 0, tmaDeltaPct: -12, absDeltaPp: -1.5 } },
];

export function WhatIfSimulator({
  summary,
  params,
  result,
  onChange,
  onReset,
}: WhatIfSimulatorProps) {
  const isModified =
    params.volumeDeltaPct !== 0 || params.tmaDeltaPct !== 0 || params.absDeltaPp !== 0;

  const slaBelowTarget = result.simulatedSlaPct < summary.slaTarget;
  const highOccupancy = result.simulatedOccupancyPct >= 88;

  return (
    <section className="rounded-2xl border border-violet-200/90 bg-gradient-to-br from-white via-white to-violet-50/40 p-5 shadow-xs">
      <div className="flex flex-col justify-between gap-3 border-b border-violet-100 pb-4 md:flex-row md:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white shadow-xs">
            <SlidersHorizontal className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">
                Simulador de cenários (&ldquo;E se?&rdquo;)
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-semibold text-violet-800">
                <Sparkles className="h-3 w-3" />
                Cálculo em tempo real
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              Altere volume, TMA ou absenteísmo sobre o filtro atual para estimar o impacto em
              headcount, SLA, ocupação e custo mensal.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              onClick={() => onChange(preset.params)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-violet-300 hover:bg-violet-50 hover:text-violet-800"
            >
              {preset.label}
            </button>
          ))}
          {isModified && (
            <button
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Resetar
            </button>
          )}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sliders */}
        <div className="space-y-4 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">Variação de Volume</span>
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
              className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-violet-600"
            />
            <div className="mt-1 flex justify-between text-[11px] text-slate-400 tabular-nums">
              <span>-30%</span>
              <span>0%</span>
              <span>+50%</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">Variação de TMA / Produtividade</span>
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
              className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-violet-600"
            />
            <div className="mt-1 flex justify-between text-[11px] text-slate-400 tabular-nums">
              <span>-20% (mais ágil)</span>
              <span>0%</span>
              <span>+30% (mais lento)</span>
            </div>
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
              className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-violet-600"
            />
            <div className="mt-1 flex justify-between text-[11px] text-slate-400 tabular-nums">
              <span>-5 p.p.</span>
              <span>0 p.p.</span>
              <span>+10 p.p.</span>
            </div>
          </div>
        </div>

        {/* Outputs */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-medium text-slate-500">Ajuste de Headcount Escalado</div>
            <div className="mt-2 flex items-baseline gap-2">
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
                  ? 'contratação / reforço'
                  : result.hcDeltaNeeded < 0
                    ? 'capacidade livre'
                    : 'equilibrado'}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
              Necessário: <strong>{formatInteger(result.simulatedRequiredHc)}</strong> presentes
              (base: {formatInteger(result.baselineRequiredHc)})
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-medium text-slate-500">SLA Projetado (Equipe Atual)</div>
            <div className="mt-2 flex items-baseline gap-2">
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
              Meta ponderada: <strong>{formatPercent(summary.slaTarget)}</strong> • Atual:{' '}
              {formatPercent(summary.actualSla)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Ocupação Projetada</span>
              {highOccupancy && (
                <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 text-[11px] font-semibold text-amber-700">
                  <AlertTriangle className="h-3 w-3" />
                  Risco de Ocupação Insuficiênte
                </span>
              )}
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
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

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-medium text-slate-500">
              Impacto Financeiro Mensal (Estimado)
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
              {result.monthlyCostImpactBRL > 0 ? '+' : ''}
              {formatCurrencyBRL(result.monthlyCostImpactBRL)}
            </div>
            <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
              Custo médio unitário: {formatCurrencyBRL(summary.avgCostPerHc)} / HC mês
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
