import React, { useMemo, useState } from 'react';
import { ArrowUpDown, ChevronDown, ChevronRight, SlidersHorizontal } from 'lucide-react';
import {
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CapacityDailyRecord, OperationId, SiteId } from '../../data/capacityData';
import { BreakdownRow, buildTimeSeries } from '../../utils/capacityMath';
import {
  formatInteger,
  formatPercent,
  formatSignedPercent,
  formatSignedPp,
  formatTma,
} from '../../utils/formatters';
import { StatusBadge } from '../../components/ui/StatusBadge';

interface CapacityTableProps {
  rows: BreakdownRow[];
  filteredRecords: CapacityDailyRecord[];
  onFocusRowForSimulation: (siteId: SiteId, operationId: OperationId) => void;
}

type SortKey = 'slaDeltaPp' | 'volumeDeltaPct' | 'hcGap' | 'actualAbsPct' | 'actualSla';

export function CapacityTable({
  rows,
  filteredRecords,
  onFocusRowForSimulation,
}: CapacityTableProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | 'critical' | 'warning' | 'ok'>('all');
  const [sortKey, setSortKey] = useState<SortKey>('slaDeltaPp');
  const [sortAsc, setSortAsc] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const visibleRows = useMemo(() => {
    const filtered =
      statusFilter === 'all' ? rows : rows.filter((row) => row.status === statusFilter);

    return [...filtered].sort((a, b) => {
      const diff = a[sortKey] - b[sortKey];
      return sortAsc ? diff : -diff;
    });
  }, [rows, statusFilter, sortKey, sortAsc]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((v) => !v);
    } else {
      setSortKey(key);
      setSortAsc(key === 'slaDeltaPp' || key === 'hcGap');
    }
  };

  const expandedTrend = useMemo(() => {
    if (!expandedId) return [];
    const [siteId, operationId] = expandedId.split('::');
    const subset = filteredRecords.filter(
      (r) => r.siteId === siteId && r.operationId === operationId,
    );
    return buildTimeSeries(subset, subset.length > 45 ? 'weekly' : 'daily');
  }, [expandedId, filteredRecords]);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Matriz Detalhada por Unidade &amp; Operação (Clique na linha para Drill-down)
          </h3>
          <p className="text-xs text-slate-500">
            Ordenada por desvio de SLA com diagnóstico automático do principal ofensor.
          </p>
        </div>

        <div className="inline-flex w-fit rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
          {(
            [
              { id: 'all', label: `Todos (${rows.length})` },
              {
                id: 'critical',
                label: `Crítico (${rows.filter((r) => r.status === 'critical').length})`,
              },
              {
                id: 'warning',
                label: `Atenção (${rows.filter((r) => r.status === 'warning').length})`,
              },
              { id: 'ok', label: `Na meta (${rows.filter((r) => r.status === 'ok').length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                statusFilter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            <tr>
              <th className="py-3 pr-2 pl-5">Unidade / Operação</th>
              <th className="px-3 py-3 text-right">
                <button
                  onClick={() => handleSort('volumeDeltaPct')}
                  className="inline-flex items-center gap-1 hover:text-slate-900"
                >
                  Volume Real (Δ)
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-3 text-right">
                <button
                  onClick={() => handleSort('hcGap')}
                  className="inline-flex items-center gap-1 hover:text-slate-900"
                >
                  HC Pres. / Nec.
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-3 text-right">
                <button
                  onClick={() => handleSort('actualAbsPct')}
                  className="inline-flex items-center gap-1 hover:text-slate-900"
                >
                  Absenteísmo
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-3 text-right">TMA Real</th>
              <th className="px-3 py-3 text-right">
                <button
                  onClick={() => handleSort('slaDeltaPp')}
                  className="inline-flex items-center gap-1 hover:text-slate-900"
                >
                  SLA Real (Δ Meta)
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-3">Status</th>
              <th className="py-3 pr-5 pl-3">Principal Ofensor</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {visibleRows.map((row) => {
              const isExpanded = expandedId === row.id;
              return (
                <React.Fragment key={row.id}>
                  <tr
                    onClick={() => setExpandedId(isExpanded ? null : row.id)}
                    className={`cursor-pointer transition-colors ${
                      isExpanded ? 'bg-blue-50/50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3 pr-2 pl-5">
                      <div className="flex items-center gap-2">
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4 shrink-0 text-blue-600" />
                        ) : (
                          <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                        )}
                        <div>
                          <div className="font-semibold text-slate-900">{row.operationName}</div>
                          <div className="text-[11px] text-slate-500">
                            {row.siteName} ({row.siteId})
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-3 text-right tabular-nums">
                      <div className="font-semibold text-slate-900">
                        {formatInteger(row.actualVolume)}
                      </div>
                      <div
                        className={`text-[11px] font-medium ${
                          row.volumeDeltaPct >= 7 ? 'text-amber-700' : 'text-slate-500'
                        }`}
                      >
                        {formatSignedPercent(row.volumeDeltaPct)}
                      </div>
                    </td>

                    <td className="px-3 py-3 text-right tabular-nums">
                      <div className="font-semibold text-slate-900">
                        {row.avgActualHc} / {row.avgRequiredHc}
                      </div>
                      <div
                        className={`text-[11px] font-medium ${
                          row.hcGap < -2
                            ? 'text-rose-600'
                            : row.hcGap > 2
                              ? 'text-emerald-600'
                              : 'text-slate-500'
                        }`}
                      >
                        {row.hcGap > 0 ? `+${row.hcGap}` : row.hcGap} HC
                      </div>
                    </td>

                    <td className="px-3 py-3 text-right tabular-nums">
                      <span
                        className={`font-semibold ${
                          row.actualAbsPct >= 8
                            ? 'text-rose-600'
                            : row.actualAbsPct >= 6.8
                              ? 'text-amber-700'
                              : 'text-slate-800'
                        }`}
                      >
                        {formatPercent(row.actualAbsPct)}
                      </span>
                    </td>

                    <td className="px-3 py-3 text-right tabular-nums whitespace-nowrap">
                      <div className="font-medium text-slate-800">{formatTma(row.actualTmaSec)}</div>
                      <div className="text-[11px] text-slate-400">
                        meta {formatTma(row.plannedTmaSec)}
                      </div>
                    </td>

                    <td className="px-3 py-3 text-right tabular-nums">
                      <div className="font-bold text-slate-900">{formatPercent(row.actualSla)}</div>
                      <div
                        className={`text-[11px] font-semibold ${
                          row.slaDeltaPp < -2
                            ? 'text-rose-600'
                            : row.slaDeltaPp < 0
                              ? 'text-amber-700'
                              : 'text-emerald-600'
                        }`}
                      >
                        {formatSignedPp(row.slaDeltaPp)}
                      </div>
                    </td>

                    <td className="px-3 py-3">
                      <StatusBadge status={row.status} />
                    </td>

                    <td className="py-3 pr-5 pl-3 text-slate-600">{row.mainDriver}</td>
                  </tr>

                  {isExpanded && (
                    <tr className="bg-slate-50/90">
                      <td colSpan={8} className="px-6 py-4">
                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                          <div className="space-y-3 lg:col-span-5">
                            <div className="text-xs font-bold tracking-wide text-slate-700 uppercase">
                              Drill-down: {row.siteName} • {row.operationName}
                            </div>
                            <div className="grid grid-cols-2 gap-2.5 text-xs">
                              <div className="rounded-lg border border-slate-200 bg-white p-3">
                                <div className="text-[11px] text-slate-500">Volume Planejado</div>
                                <div className="mt-0.5 font-bold text-slate-900 tabular-nums">
                                  {formatInteger(row.plannedVolume)}
                                </div>
                              </div>
                              <div className="rounded-lg border border-slate-200 bg-white p-3">
                                <div className="text-[11px] text-slate-500">HC Escalado Médio</div>
                                <div className="mt-0.5 font-bold text-slate-900 tabular-nums">
                                  {row.avgPlannedHc} posições
                                </div>
                              </div>
                              <div className="rounded-lg border border-slate-200 bg-white p-3">
                                <div className="text-[11px] text-slate-500">Ocupação Média</div>
                                <div className="mt-0.5 font-bold text-slate-900 tabular-nums">
                                  {formatPercent(row.occupancyPct)}
                                </div>
                              </div>
                              <div className="rounded-lg border border-slate-200 bg-white p-3">
                                <div className="text-[11px] text-slate-500">Meta de SLA</div>
                                <div className="mt-0.5 font-bold text-slate-900 tabular-nums">
                                  {formatPercent(row.slaTarget)}
                                </div>
                              </div>
                            </div>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onFocusRowForSimulation(row.siteId, row.operationId);
                              }}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-700"
                            >
                              <SlidersHorizontal className="h-3.5 w-3.5" />
                              Filtrar e simular só esta operação
                            </button>
                          </div>

                          <div className="rounded-xl border border-slate-200 bg-white p-3.5 lg:col-span-7">
                            <div className="mb-2 text-xs font-semibold text-slate-700">
                              Tendência de SLA no período ({row.siteId} • {row.operationName})
                            </div>
                            <div className="h-[150px] w-full">
                              <ResponsiveContainer width="100%" height="100%">
                                <LineChart
                                  data={expandedTrend}
                                  margin={{ top: 6, right: 12, left: -18, bottom: 0 }}
                                >
                                  <XAxis
                                    dataKey="label"
                                    tick={{ fontSize: 10, fill: '#64748b' }}
                                    axisLine={false}
                                    tickLine={false}
                                  />
                                  <YAxis
                                    domain={[50, 100]}
                                    tick={{ fontSize: 10, fill: '#64748b' }}
                                    axisLine={false}
                                    tickLine={false}
                                    tickFormatter={(v) => `${v}%`}
                                  />
                                  <Tooltip
                                    formatter={(v: number) => [formatPercent(v), 'SLA Real']}
                                    contentStyle={{ fontSize: '11px', borderRadius: '8px' }}
                                  />
                                  <ReferenceLine
                                    y={row.slaTarget}
                                    stroke="#059669"
                                    strokeDasharray="3 3"
                                  />
                                  <Line
                                    type="monotone"
                                    dataKey="actualSla"
                                    stroke="#1d4ed8"
                                    strokeWidth={2}
                                    dot={false}
                                  />
                                </LineChart>
                              </ResponsiveContainer>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}

            {visibleRows.length === 0 && (
              <tr>
                <td colSpan={8} className="py-8 text-center text-sm text-slate-500">
                  Nenhuma linha encontrada para o filtro selecionado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
