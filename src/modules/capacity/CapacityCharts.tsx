import { useState } from 'react';
import {
  Bar,
  BarChart,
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
import { CapacityDailyRecord, OPERATIONS, SITES, SiteId } from '../../data/capacityData';
import { TimeSeriesPoint, summarizeCapacity } from '../../utils/capacityMath';
import { formatInteger, formatPercent } from '../../utils/formatters';

interface CapacityChartsProps {
  timeSeries: TimeSeriesPoint[];
  filteredRecords: CapacityDailyRecord[];
  slaTarget: number;
  selectedSite: SiteId | 'ALL';
  onQuickSelectSite: (siteId: SiteId | 'ALL') => void;
}

export function CapacityCharts({
  timeSeries,
  filteredRecords,
  slaTarget,
  selectedSite,
  onQuickSelectSite,
}: CapacityChartsProps) {
  const [seriesMetric, setSeriesMetric] = useState<'volume' | 'hc'>('volume');

  // Comparativo por Unidade (ou por Operação quando uma unidade específica está filtrada)
  const compareByOperation = selectedSite !== 'ALL';

  const comparisonData = compareByOperation
    ? OPERATIONS.map((op) => {
        const subset = filteredRecords.filter((r) => r.operationId === op.id);
        const s = summarizeCapacity(subset);
        return {
          key: op.id,
          name: op.name.split(' ')[0],
          fullName: op.name,
          escalado: Math.round(s.avgPlannedHc),
          presente: Math.round(s.avgActualHc),
          necessario: Math.round(s.avgRequiredHc),
          sla: Number(s.actualSla.toFixed(1)),
        };
      })
    : SITES.map((site) => {
        const subset = filteredRecords.filter((r) => r.siteId === site.id);
        const s = summarizeCapacity(subset);
        return {
          key: site.id,
          name: site.name,
          fullName: site.city,
          escalado: Math.round(s.avgPlannedHc),
          presente: Math.round(s.avgActualHc),
          necessario: Math.round(s.avgRequiredHc),
          sla: Number(s.actualSla.toFixed(1)),
        };
      });

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
      {/* Evolução Temporal */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-7">
        <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Evolução Temporal — Planejado vs. Realizado &amp; SLA
            </h3>
            <p className="text-xs text-slate-500">
              Acompanhamento do equilíbrio entre demanda/capacidade e nível de serviço.
            </p>
          </div>
          <div className="inline-flex w-fit rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
            <button
              onClick={() => setSeriesMetric('volume')}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                seriesMetric === 'volume'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Volume
            </button>
            <button
              onClick={() => setSeriesMetric('hc')}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                seriesMetric === 'hc'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Headcount
            </button>
          </div>
        </div>

        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={timeSeries} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={{ stroke: '#e2e8f0' }}
                tickLine={false}
              />
              <YAxis
                yAxisId="left"
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) =>
                  seriesMetric === 'volume' && v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)
                }
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[55, 100]}
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderColor: '#e2e8f0',
                  borderRadius: '12px',
                  fontSize: '12px',
                  boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
                }}
                formatter={(value: number, name: string) => {
                  if (name.includes('SLA')) return [formatPercent(value), name];
                  return [formatInteger(value), name];
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />

              {seriesMetric === 'volume' ? (
                <>
                  <Bar
                    yAxisId="left"
                    dataKey="plannedVolume"
                    name="Volume Planejado"
                    fill="#cbd5e1"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="actualVolume"
                    name="Volume Realizado"
                    fill="#1d4ed8"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                  />
                </>
              ) : (
                <>
                  <Bar
                    yAxisId="left"
                    dataKey="requiredHc"
                    name="HC Necessário"
                    fill="#94a3b8"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="actualHc"
                    name="HC Presente"
                    fill="#1d4ed8"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                  />
                </>
              )}

              <ReferenceLine
                yAxisId="right"
                y={slaTarget}
                stroke="#059669"
                strokeDasharray="4 4"
                strokeWidth={1.5}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="actualSla"
                name="SLA Real (%)"
                stroke="#059669"
                strokeWidth={2.5}
                dot={{ r: 3, fill: '#059669' }}
                activeDot={{ r: 5 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Comparativo por Unidade / Operação */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-5">
        <div className="mb-4 flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              {compareByOperation
                ? 'Capacidade por Operação (Unidade filtrada)'
                : 'Capacidade por Unidade (Clique para filtrar)'}
            </h3>
            <p className="text-xs text-slate-500">
              Comparação entre HC Presente e HC Necessário para a demanda real.
            </p>
          </div>
          {compareByOperation && (
            <button
              onClick={() => onQuickSelectSite('ALL')}
              className="shrink-0 rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
            >
              Ver todas
            </button>
          )}
        </div>

        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={comparisonData}
              margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              onClick={(state) => {
                if (!compareByOperation && state?.activePayload?.[0]?.payload?.key) {
                  onQuickSelectSite(state.activePayload[0].payload.key as SiteId);
                }
              }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={{ stroke: '#e2e8f0' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderColor: '#e2e8f0',
                  borderRadius: '12px',
                  fontSize: '12px',
                  boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Bar
                dataKey="escalado"
                name="HC Escalado"
                fill="#cbd5e1"
                radius={[4, 4, 0, 0]}
                className={!compareByOperation ? 'cursor-pointer' : undefined}
              />
              <Bar
                dataKey="presente"
                name="HC Presente"
                fill="#1d4ed8"
                radius={[4, 4, 0, 0]}
                className={!compareByOperation ? 'cursor-pointer' : undefined}
              />
              <Bar
                dataKey="necessario"
                name="HC Necessário"
                fill="#d97706"
                radius={[4, 4, 0, 0]}
                className={!compareByOperation ? 'cursor-pointer' : undefined}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
