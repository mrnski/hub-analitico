import { useMemo, useState } from 'react';
import { Clock, Download, Filter, PackageCheck, Truck, Warehouse } from 'lucide-react';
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
import { LOGISTICS_RECORDS, LogisticsRecord, SHOWCASE_MONTHS } from '../../data/showcaseData';
import { KpiCard } from '../../components/ui/KpiCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { downloadCsv } from '../../utils/csvExport';
import { formatDecimal, formatInteger, formatPercent, formatSignedPp } from '../../utils/formatters';

export function LogisticsModule() {
  const [selectedCd, setSelectedCd] = useState<string>('ALL');
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');

  const filtered = useMemo(
    () =>
      LOGISTICS_RECORDS.filter(
        (r) =>
          (selectedCd === 'ALL' || r.cdId === selectedCd) &&
          (selectedMonth === 'ALL' || r.monthKey === selectedMonth),
      ),
    [selectedCd, selectedMonth],
  );

  const summary = useMemo(() => {
    const deliveries = filtered.reduce((acc, r) => acc + r.deliveries, 0);
    const onTime = filtered.reduce((acc, r) => acc + r.onTimeDeliveries, 0);
    const otif = deliveries > 0 ? (onTime / deliveries) * 100 : 0;
    const avgLt =
      deliveries > 0
        ? filtered.reduce((acc, r) => acc + r.avgLeadTimeDays * r.deliveries, 0) / deliveries
        : 0;
    const avgOcc =
      filtered.length > 0
        ? filtered.reduce((acc, r) => acc + r.cdOccupancyPct, 0) / filtered.length
        : 0;
    return { deliveries, onTime, otif, avgLt, avgOcc };
  }, [filtered]);

  const monthlySeries = useMemo(() => {
    return SHOWCASE_MONTHS.map((m) => {
      const items = filtered.filter((r) => r.monthKey === m.key);
      const del = items.reduce((a, r) => a + r.deliveries, 0);
      const onTime = items.reduce((a, r) => a + r.onTimeDeliveries, 0);
      return {
        label: m.label,
        deliveries: del,
        otif: del > 0 ? Number(((onTime / del) * 100).toFixed(1)) : 0,
      };
    }).filter((x) => x.deliveries > 0);
  }, [filtered]);

  const cdBreakdown = useMemo(() => {
    const map = new Map<string, LogisticsRecord[]>();
    for (const r of filtered) {
      const arr = map.get(r.cdId);
      if (arr) arr.push(r);
      else map.set(r.cdId, [r]);
    }
    return Array.from(map.values()).map((items) => {
      const deliveries = items.reduce((a, r) => a + r.deliveries, 0);
      const onTime = items.reduce((a, r) => a + r.onTimeDeliveries, 0);
      const otif = deliveries > 0 ? (onTime / deliveries) * 100 : 0;
      const avgLt = items.reduce((a, r) => a + r.avgLeadTimeDays, 0) / items.length;
      const avgOcc = items.reduce((a, r) => a + r.cdOccupancyPct, 0) / items.length;
      const last = items[items.length - 1];
      const status: 'ok' | 'warning' | 'critical' =
        otif >= 94 ? 'ok' : otif >= 91.5 ? 'warning' : 'critical';

      return {
        cdId: last.cdId,
        cdName: last.cdName,
        routeName: last.routeName,
        deliveries,
        otif: Number(otif.toFixed(1)),
        deltaOtif: Number((otif - 94).toFixed(1)),
        avgLt: Number(avgLt.toFixed(1)),
        targetLt: last.targetLeadTimeDays,
        avgOcc: Number(avgOcc.toFixed(1)),
        status,
        reason: last.delayReason,
      };
    });
  }, [filtered]);

  const handleExport = () => {
    downloadCsv(
      'vertice-logistica-otif.csv',
      [
        { key: 'cdName', label: 'CD' },
        { key: 'routeName', label: 'Rota' },
        { key: 'deliveries', label: 'Entregas' },
        { key: 'otif', label: 'OTIF (%)' },
        { key: 'avgLt', label: 'Lead Time Medio (dias)' },
        { key: 'avgOcc', label: 'Ocupacao CD (%)' },
        { key: 'reason', label: 'Diagnostico' },
      ],
      cdBreakdown,
    );
  };

  return (
    <div className="space-y-6">
      {/* Filtros */}
      <section className="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center gap-1.5 self-center pr-1 text-xs font-semibold text-slate-600">
          <Filter className="h-4 w-4 text-blue-700" />
          Filtros
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500">Período</label>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="mt-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800"
          >
            <option value="ALL">Acumulado 6 meses</option>
            {SHOWCASE_MONTHS.map((m) => (
              <option key={m.key} value={m.key}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500">Centro de Distribuição</label>
          <select
            value={selectedCd}
            onChange={(e) => setSelectedCd(e.target.value)}
            className="mt-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800"
          >
            <option value="ALL">Todos os CDs (4)</option>
            <option value="CD-SPO">CD São Paulo</option>
            <option value="CD-CTB">CD Curitiba</option>
            <option value="CD-BHZ">CD Belo Horizonte</option>
            <option value="CD-REC">CD Recife</option>
          </select>
        </div>

        <button
          onClick={handleExport}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
        >
          <Download className="h-3.5 w-3.5" />
          Exportar CSV
        </button>
      </section>

      {/* KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="OTIF (No Prazo)"
          value={formatPercent(summary.otif)}
          sublabel="Meta contratual: 94,0%"
          deltaText={formatSignedPp(summary.otif - 94)}
          tone={summary.otif >= 94 ? 'positive' : summary.otif >= 92 ? 'warning' : 'negative'}
          icon={<PackageCheck className="h-4 w-4" />}
        />
        <KpiCard
          label="Volume de Entregas"
          value={formatInteger(summary.deliveries)}
          sublabel={`${formatInteger(summary.onTime)} entregas dentro do prazo`}
          icon={<Truck className="h-4 w-4" />}
        />
        <KpiCard
          label="Lead Time Médio"
          value={`${formatDecimal(summary.avgLt)} dias`}
          sublabel="Tempo médio coleta → entrega"
          tone={summary.avgLt <= 2.6 ? 'positive' : 'warning'}
          icon={<Clock className="h-4 w-4" />}
        />
        <KpiCard
          label="Ocupação Média CDs"
          value={formatPercent(summary.avgOcc)}
          sublabel="Faixa saudável: até 85%"
          tone={summary.avgOcc > 88 ? 'negative' : summary.avgOcc > 84 ? 'warning' : 'positive'}
          icon={<Warehouse className="h-4 w-4" />}
        />
      </section>

      {/* Gráficos */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-7">
          <h3 className="text-sm font-bold text-slate-900">Evolução Mensal — Volume &amp; OTIF (%)</h3>
          <p className="mb-4 text-xs text-slate-500">Relação entre picos de expedição e cumprimento de prazo.</p>
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={monthlySeries} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  domain={[82, 100]}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar yAxisId="left" dataKey="deliveries" name="Entregas" fill="#cbd5e1" radius={[4, 4, 0, 0]} maxBarSize={32} />
                <ReferenceLine yAxisId="right" y={94} stroke="#059669" strokeDasharray="4 4" />
                <Line yAxisId="right" type="monotone" dataKey="otif" name="OTIF (%)" stroke="#1d4ed8" strokeWidth={2.5} dot={{ r: 3 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-5">
          <h3 className="text-sm font-bold text-slate-900">Ocupação vs. OTIF por CD</h3>
          <p className="mb-4 text-xs text-slate-500">CDs acima de 88% de ocupação tendem a pressionar o SLA.</p>
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cdBreakdown} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="cdId" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="avgOcc" name="Ocupação (%)" fill="#d97706" radius={[4, 4, 0, 0]} maxBarSize={28} />
                <Bar dataKey="otif" name="OTIF (%)" fill="#1d4ed8" radius={[4, 4, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Tabela */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 p-5">
          <h3 className="text-sm font-bold text-slate-900">Desempenho por Centro de Distribuição &amp; Rota</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500 uppercase">
              <tr>
                <th className="py-3 pl-5">CD / Rota</th>
                <th className="px-3 py-3 text-right">Entregas</th>
                <th className="px-3 py-3 text-right">OTIF (Δ Meta)</th>
                <th className="px-3 py-3 text-right">Lead Time</th>
                <th className="px-3 py-3 text-right">Ocupação</th>
                <th className="px-3 py-3">Status</th>
                <th className="py-3 pr-5">Diagnóstico de Prazo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {cdBreakdown.map((row) => (
                <tr key={row.cdId} className="hover:bg-slate-50">
                  <td className="py-3 pl-5">
                    <div className="font-semibold text-slate-900">{row.cdName}</div>
                    <div className="text-[11px] text-slate-500">{row.routeName}</div>
                  </td>
                  <td className="px-3 py-3 text-right font-semibold tabular-nums">{formatInteger(row.deliveries)}</td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    <div className="font-bold text-slate-900">{formatPercent(row.otif)}</div>
                    <div className={`text-[11px] ${row.deltaOtif < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {formatSignedPp(row.deltaOtif)}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums whitespace-nowrap">
                    {formatDecimal(row.avgLt)}d <span className="text-slate-400">(meta {formatDecimal(row.targetLt)}d)</span>
                  </td>
                  <td className="px-3 py-3 text-right font-semibold tabular-nums">{formatPercent(row.avgOcc)}</td>
                  <td className="px-3 py-3">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="py-3 pr-5 text-slate-600">{row.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
