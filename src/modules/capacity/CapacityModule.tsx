import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Clock,
  Download,
  Filter,
  LayoutDashboard,
  RotateCcw,
  SlidersHorizontal,
  Target,
  UserMinus,
  Users,
} from 'lucide-react';
import {
  AVAILABLE_MONTHS,
  CAPACITY_RECORDS,
  OPERATIONS,
  OperationId,
  SITES,
  SiteId,
} from '../../data/capacityData';
import {
  CapacityFilters,
  Granularity,
  WhatIfParams,
  buildBreakdownRows,
  buildTimeSeries,
  calculateWhatIf,
  filterCapacityRecords,
  summarizeCapacity,
} from '../../utils/capacityMath';
import { downloadCsv } from '../../utils/csvExport';
import {
  formatInteger,
  formatPercent,
  formatSignedPercent,
  formatSignedPp,
  formatTma,
} from '../../utils/formatters';
import { KpiCard } from '../../components/ui/KpiCard';
import { CapacityCharts } from './CapacityCharts';
import { WhatIfSimulator } from './WhatIfSimulator';
import { CapacityTable } from './CapacityTable';

const DEFAULT_FILTERS: CapacityFilters = {
  period: '90d',
  siteId: 'ALL',
  operationId: 'ALL',
  granularity: 'weekly',
};

const DEFAULT_WHATIF: WhatIfParams = {
  volumeDeltaPct: 0,
  tmaDeltaPct: 0,
  absDeltaPp: 0,
  aiContainmentPct: 0,
  escalatedTmaUpliftPct: 0,
  queueModel: 'erlangA',
  patienceSec: 120,
  targetAnswerSec: 20,
};

type CapacityViewMode = 'all' | 'simulator' | 'executive';

interface CapacityModuleProps {
  initialView?: CapacityViewMode;
  onOpenDecisions?: () => void;
}

export function CapacityModule({ initialView = 'all', onOpenDecisions }: CapacityModuleProps = {}) {
  const [viewMode, setViewMode] = useState<CapacityViewMode>(initialView);
  const [filters, setFilters] = useState<CapacityFilters>(DEFAULT_FILTERS);
  const [whatIfParams, setWhatIfParams] = useState<WhatIfParams>(DEFAULT_WHATIF);
  const simulatorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setViewMode(initialView);
  }, [initialView]);

  const filteredRecords = useMemo(
    () => filterCapacityRecords(CAPACITY_RECORDS, filters),
    [filters],
  );

  const summary = useMemo(() => summarizeCapacity(filteredRecords), [filteredRecords]);

  const timeSeries = useMemo(
    () => buildTimeSeries(filteredRecords, filters.granularity),
    [filteredRecords, filters.granularity],
  );

  const breakdownRows = useMemo(() => buildBreakdownRows(filteredRecords), [filteredRecords]);

  const whatIfResult = useMemo(
    () => calculateWhatIf(summary, whatIfParams),
    [summary, whatIfParams],
  );

  const hasCustomFilter =
    filters.period !== DEFAULT_FILTERS.period ||
    filters.siteId !== 'ALL' ||
    filters.operationId !== 'ALL' ||
    filters.granularity !== DEFAULT_FILTERS.granularity;

  const handleExportCsv = () => {
    downloadCsv(
      `nortesul-capacity-${filters.period}-${filters.siteId}.csv`,
      [
        { key: 'siteName', label: 'Unidade' },
        { key: 'operationName', label: 'Operacao' },
        { key: 'plannedVolume', label: 'Volume Planejado' },
        { key: 'actualVolume', label: 'Volume Realizado' },
        { key: 'volumeDeltaPct', label: 'Desvio Volume (%)' },
        { key: 'avgPlannedHc', label: 'HC Escalado Medio' },
        { key: 'avgActualHc', label: 'HC Presente Medio' },
        { key: 'avgRequiredHc', label: 'HC Necessario Medio' },
        { key: 'hcGap', label: 'Gap HC' },
        { key: 'actualAbsPct', label: 'Absenteismo (%)' },
        { key: 'actualTmaSec', label: 'TMA Real (s)' },
        { key: 'actualSla', label: 'SLA Real (%)' },
        { key: 'slaTarget', label: 'Meta SLA (%)' },
        { key: 'mainDriver', label: 'Principal Ofensor' },
      ],
      breakdownRows.map((r) => ({
        siteName: r.siteName,
        operationName: r.operationName,
        plannedVolume: r.plannedVolume,
        actualVolume: r.actualVolume,
        volumeDeltaPct: r.volumeDeltaPct,
        avgPlannedHc: r.avgPlannedHc,
        avgActualHc: r.avgActualHc,
        avgRequiredHc: r.avgRequiredHc,
        hcGap: r.hcGap,
        actualAbsPct: r.actualAbsPct,
        actualTmaSec: r.actualTmaSec,
        actualSla: r.actualSla,
        slaTarget: r.slaTarget,
        mainDriver: r.mainDriver,
      })),
    );
  };

  const handleFocusRowForSimulation = (siteId: SiteId, operationId: OperationId) => {
    setFilters((prev) => ({ ...prev, siteId, operationId }));
    if (viewMode === 'executive') {
      setViewMode('simulator');
    } else {
      simulatorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const showExecutive = viewMode === 'all' || viewMode === 'executive';
  const showSimulator = viewMode === 'all' || viewMode === 'simulator';

  return (
    <div className="space-y-6">
      {/* Navegação rápida dentro do módulo */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-xs shadow-xs">
          <button
            onClick={() => setViewMode('all')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition-colors ${
              viewMode === 'all'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            Visão Completa
          </button>
          <button
            onClick={() => setViewMode('simulator')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition-colors ${
              viewMode === 'simulator'
                ? 'bg-violet-600 text-white'
                : 'text-slate-600 hover:bg-violet-50 hover:text-violet-800'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Simulador de Cenários
          </button>
          <button
            onClick={() => setViewMode('executive')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition-colors ${
              viewMode === 'executive'
                ? 'bg-blue-700 text-white'
                : 'text-slate-600 hover:bg-blue-50 hover:text-blue-800'
            }`}
          >
            <Activity className="h-3.5 w-3.5" />
            Painel &amp; Desvios
          </button>
        </div>

        <span className="text-xs text-slate-500">
          {viewMode === 'simulator'
            ? 'Teste variações de volume, faltas, tempo de atendimento e contenção por bot em tempo real'
            : 'Os filtros abaixo alimentam o painel e o simulador em tempo real'}
        </span>
      </div>
      {/* Barra de Filtros Cruzados */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex items-center gap-1.5 self-center pr-1 text-xs font-semibold text-slate-600">
            <Filter className="h-4 w-4 text-blue-700" />
            Filtros
          </div>

          {/* Período */}
          <div className="min-w-[140px] flex-1 sm:flex-none">
            <label className="block text-[11px] font-medium text-slate-500">Período</label>
            <select
              value={filters.period}
              onChange={(e) => setFilters((f) => ({ ...f, period: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
            >
              <option value="30d">Últimos 30 dias</option>
              <option value="90d">Últimos 90 dias</option>
              <option value="6m">Últimos 6 meses</option>
              <optgroup label="Mês específico">
                {AVAILABLE_MONTHS.map((m) => (
                  <option key={m.key} value={m.key}>
                    {m.label}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          {/* Unidade */}
          <div className="min-w-[145px] flex-1 sm:flex-none">
            <label className="block text-[11px] font-medium text-slate-500">Unidade / Site</label>
            <select
              value={filters.siteId}
              onChange={(e) =>
                setFilters((f) => ({ ...f, siteId: e.target.value as SiteId | 'ALL' }))
              }
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
            >
              <option value="ALL">Todas as unidades (4)</option>
              {SITES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.id})
                </option>
              ))}
            </select>
          </div>

          {/* Operação */}
          <div className="min-w-[165px] flex-1 sm:flex-none">
            <label className="block text-[11px] font-medium text-slate-500">Operação / Fila</label>
            <select
              value={filters.operationId}
              onChange={(e) =>
                setFilters((f) => ({ ...f, operationId: e.target.value as OperationId | 'ALL' }))
              }
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
            >
              <option value="ALL">Todas as operações (4)</option>
              {OPERATIONS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </div>

          {/* Granularidade */}
          <div>
            <label className="block text-[11px] font-medium text-slate-500">Visão Temporal</label>
            <div className="mt-1 inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
              {(
                [
                  { id: 'monthly', label: 'Mensal' },
                  { id: 'weekly', label: 'Semanal' },
                  { id: 'daily', label: 'Diária' },
                ] as { id: Granularity; label: string }[]
              ).map((g) => (
                <button
                  key={g.id}
                  onClick={() => setFilters((f) => ({ ...f, granularity: g.id }))}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    filters.granularity === g.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          {/* Ações */}
          <div className="ml-auto flex items-center gap-2">
            {hasCustomFilter && (
              <button
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Limpar
              </button>
            )}
            <button
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar CSV
            </button>
          </div>
        </div>
      </section>

      {/* Simulador em destaque no topo quando no modo Simulador */}
      {viewMode === 'simulator' && (
        <div ref={simulatorRef}>
          <WhatIfSimulator
            summary={summary}
            params={whatIfParams}
            result={whatIfResult}
            onChange={setWhatIfParams}
            onReset={() => setWhatIfParams(DEFAULT_WHATIF)}
            onOpenDecisions={onOpenDecisions}
          />
        </div>
      )}

      {/* 5 KPIs Executivos */}
      {showExecutive && (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          label="Volume Realizado"
          value={formatInteger(summary.actualVolume)}
          sublabel={`Planejado: ${formatInteger(summary.plannedVolume)} (${summary.dayCount} dias)`}
          deltaText={formatSignedPercent(summary.volumeDeltaPct)}
          tone={
            Math.abs(summary.volumeDeltaPct) <= 4
              ? 'positive'
              : summary.volumeDeltaPct > 8
                ? 'warning'
                : 'neutral'
          }
          icon={<Activity className="h-4 w-4" />}
        />

        <KpiCard
          label="Headcount Presente"
          value={`${formatInteger(summary.avgActualHc)} HC`}
          sublabel={`Necessário: ${formatInteger(summary.avgRequiredHc)} • Escalado: ${formatInteger(summary.avgPlannedHc)}`}
          deltaText={`${summary.hcGap > 0 ? '+' : ''}${Math.round(summary.hcGap)} HC`}
          tone={summary.hcGap >= 0 ? 'positive' : summary.hcGap < -8 ? 'negative' : 'warning'}
          icon={<Users className="h-4 w-4" />}
        />

        <KpiCard
          label="Absenteísmo"
          value={formatPercent(summary.actualAbsPct)}
          sublabel={`Planejado: ${formatPercent(summary.plannedAbsPct)}`}
          deltaText={formatSignedPp(summary.absDeltaPp)}
          tone={
            summary.absDeltaPp <= 0.5
              ? 'positive'
              : summary.absDeltaPp >= 2
                ? 'negative'
                : 'warning'
          }
          icon={<UserMinus className="h-4 w-4" />}
        />

        <KpiCard
          label="TMA Médio"
          value={formatTma(summary.actualTmaSec)}
          sublabel={`Meta ponderada: ${formatTma(summary.plannedTmaSec)}`}
          deltaText={formatSignedPercent(summary.tmaDeltaPct)}
          tone={
            summary.tmaDeltaPct <= 1
              ? 'positive'
              : summary.tmaDeltaPct >= 5
                ? 'negative'
                : 'warning'
          }
          icon={<Clock className="h-4 w-4" />}
        />

        <KpiCard
          label="SLA Global"
          value={formatPercent(summary.actualSla)}
          sublabel={`Meta: ${formatPercent(summary.slaTarget)} • Ocupação: ${formatPercent(summary.avgOccupancyPct)}`}
          deltaText={formatSignedPp(summary.slaDeltaPp)}
          tone={
            summary.slaDeltaPp >= 0
              ? 'positive'
              : summary.slaDeltaPp <= -3
                ? 'negative'
                : 'warning'
          }
          icon={<Target className="h-4 w-4" />}
        />
        </section>
      )}

      {/* Gráficos */}
      {showExecutive && (
        <CapacityCharts
          timeSeries={timeSeries}
          filteredRecords={filteredRecords}
          slaTarget={summary.slaTarget}
          selectedSite={filters.siteId}
          onQuickSelectSite={(siteId) => setFilters((f) => ({ ...f, siteId }))}
        />
      )}

      {/* Simulador Interativo "E se?" (na visão completa) */}
      {showSimulator && viewMode !== 'simulator' && (
        <div ref={simulatorRef}>
          <WhatIfSimulator
            summary={summary}
            params={whatIfParams}
            result={whatIfResult}
            onChange={setWhatIfParams}
            onReset={() => setWhatIfParams(DEFAULT_WHATIF)}
            onOpenDecisions={onOpenDecisions}
          />
        </div>
      )}

      {/* Tabela com Drill-down */}
      {showExecutive && (
        <CapacityTable
          rows={breakdownRows}
          filteredRecords={filteredRecords}
          onFocusRowForSimulation={handleFocusRowForSimulation}
        />
      )}
    </div>
  );
}
