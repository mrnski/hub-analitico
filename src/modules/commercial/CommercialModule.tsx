import { useMemo, useState } from 'react';
import { Award, BarChart3, Download, Filter, RotateCcw, SlidersHorizontal, Target, TrendingUp } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { COMMERCIAL_RECORDS, CommercialRecord, SHOWCASE_MONTHS } from '../../data/showcaseData';
import { KpiCard } from '../../components/ui/KpiCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { downloadCsv } from '../../utils/csvExport';
import {
  formatCurrencyBRL,
  formatInteger,
  formatPercent,
  formatSignedPercent,
  formatSignedPp,
} from '../../utils/formatters';

export function CommercialModule() {
  const [selectedRegion, setSelectedRegion] = useState<string>('ALL');
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');
  const [convDeltaPp, setConvDeltaPp] = useState<number>(0);
  const [ticketDeltaPct, setTicketDeltaPct] = useState<number>(0);

  const filtered = useMemo(
    () =>
      COMMERCIAL_RECORDS.filter(
        (r) =>
          (selectedRegion === 'ALL' || r.regionId === selectedRegion) &&
          (selectedMonth === 'ALL' || r.monthKey === selectedMonth),
      ),
    [selectedRegion, selectedMonth],
  );

  const summary = useMemo(() => {
    const leads = filtered.reduce((a, r) => a + r.leads, 0);
    const deals = filtered.reduce((a, r) => a + r.dealsClosed, 0);
    const actualRev = filtered.reduce((a, r) => a + r.actualRevenueBRL, 0);
    const targetRev = filtered.reduce((a, r) => a + r.targetRevenueBRL, 0);
    const conversion = leads > 0 ? (deals / leads) * 100 : 0;
    const avgTicket = deals > 0 ? actualRev / deals : 0;
    const attainment = targetRev > 0 ? (actualRev / targetRev) * 100 : 0;
    return { leads, deals, actualRev, targetRev, conversion, avgTicket, attainment };
  }, [filtered]);

  // Mini-simulador de atingimento de meta
  const simulation = useMemo(() => {
    const simConv = Math.max(4, Math.min(35, summary.conversion + convDeltaPp));
    const simDeals = Math.round((summary.leads * simConv) / 100);
    const simTicket = summary.avgTicket * (1 + ticketDeltaPct / 100);
    const simRevenue = Math.round(simDeals * simTicket);
    const simAttainment = summary.targetRev > 0 ? (simRevenue / summary.targetRev) * 100 : 0;
    return {
      simConv,
      simDeals,
      simRevenue,
      simAttainment,
      deltaRevenue: simRevenue - summary.actualRev,
    };
  }, [summary, convDeltaPp, ticketDeltaPct]);

  const byRegion = useMemo(() => {
    const map = new Map<string, CommercialRecord[]>();
    for (const r of filtered) {
      const arr = map.get(r.regionId);
      if (arr) arr.push(r);
      else map.set(r.regionId, [r]);
    }
    return Array.from(map.values()).map((items) => {
      const leads = items.reduce((a, r) => a + r.leads, 0);
      const deals = items.reduce((a, r) => a + r.dealsClosed, 0);
      const actual = items.reduce((a, r) => a + r.actualRevenueBRL, 0);
      const target = items.reduce((a, r) => a + r.targetRevenueBRL, 0);
      const attainment = target > 0 ? Number(((actual / target) * 100).toFixed(1)) : 0;
      const conversion = leads > 0 ? Number(((deals / leads) * 100).toFixed(1)) : 0;
      const ticket = deals > 0 ? Math.round(actual / deals) : 0;
      const status: 'ok' | 'warning' | 'critical' =
        attainment >= 100 ? 'ok' : attainment >= 93 ? 'warning' : 'critical';

      return {
        regionId: items[0].regionId,
        regionName: items[0].regionName,
        leads,
        deals,
        conversion,
        ticket,
        target,
        actual,
        attainment,
        status,
      };
    });
  }, [filtered]);

  const monthlyConversion = useMemo(() => {
    return SHOWCASE_MONTHS.map((m) => {
      const items = filtered.filter((r) => r.monthKey === m.key);
      const leads = items.reduce((a, r) => a + r.leads, 0);
      const deals = items.reduce((a, r) => a + r.dealsClosed, 0);
      return {
        label: m.label,
        conversion: leads > 0 ? Number(((deals / leads) * 100).toFixed(1)) : 0,
      };
    }).filter((x) => x.conversion > 0);
  }, [filtered]);

  const handleExport = () => {
    downloadCsv(
      'nortesul-comercial-metas.csv',
      [
        { key: 'regionName', label: 'Regional' },
        { key: 'leads', label: 'Leads' },
        { key: 'deals', label: 'Contratos' },
        { key: 'conversion', label: 'Conversao (%)' },
        { key: 'ticket', label: 'Ticket Medio (R$)' },
        { key: 'target', label: 'Meta (R$)' },
        { key: 'actual', label: 'Realizado (R$)' },
        { key: 'attainment', label: 'Atingimento (%)' },
      ],
      byRegion,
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
          <label className="block text-[11px] font-medium text-slate-500">Regional</label>
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="mt-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800"
          >
            <option value="ALL">Todas as regionais (4)</option>
            <option value="SP">Regional São Paulo</option>
            <option value="SUL">Regional Sul</option>
            <option value="MG">Regional Minas Gerais</option>
            <option value="NE">Regional Nordeste</option>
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
          label="Receita Realizada"
          value={formatCurrencyBRL(summary.actualRev)}
          sublabel={`Meta: ${formatCurrencyBRL(summary.targetRev)}`}
          deltaText={formatPercent(summary.attainment)}
          tone={summary.attainment >= 100 ? 'positive' : summary.attainment >= 95 ? 'warning' : 'negative'}
          icon={<Target className="h-4 w-4" />}
        />
        <KpiCard
          label="Taxa de Conversão"
          value={formatPercent(summary.conversion)}
          sublabel={`${formatInteger(summary.deals)} contratos / ${formatInteger(summary.leads)} leads`}
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <KpiCard
          label="Ticket Médio"
          value={formatCurrencyBRL(summary.avgTicket)}
          sublabel="Receita média por contrato"
          icon={<BarChart3 className="h-4 w-4" />}
        />
        <KpiCard
          label="Contratos Fechados"
          value={formatInteger(summary.deals)}
          sublabel="Novos contratos no recorte"
          icon={<Award className="h-4 w-4" />}
        />
      </section>

      {/* Mini-Simulador de Atingimento */}
      <section className="rounded-2xl border border-violet-200 bg-gradient-to-br from-white to-violet-50/50 p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-violet-100 pb-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-violet-600" />
            <h3 className="text-sm font-bold text-slate-900">Simulação Rápida de Atingimento de Meta</h3>
          </div>
          {(convDeltaPp !== 0 || ticketDeltaPct !== 0) && (
            <button
              onClick={() => {
                setConvDeltaPp(0);
                setTicketDeltaPct(0);
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-800"
            >
              <RotateCcw className="h-3 w-3" />
              Resetar
            </button>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            <div>
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700">Ganho de Conversão</span>
                <span className="font-bold text-violet-700 tabular-nums">
                  {formatSignedPp(convDeltaPp)} ({formatPercent(simulation.simConv)})
                </span>
              </div>
              <input
                type="range"
                min={-3}
                max={5}
                step={0.5}
                value={convDeltaPp}
                onChange={(e) => setConvDeltaPp(Number(e.target.value))}
                className="mt-2 h-2 w-full cursor-pointer accent-violet-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700">Variação de Ticket Médio</span>
                <span className="font-bold text-violet-700 tabular-nums">
                  {formatSignedPercent(ticketDeltaPct, 0)}
                </span>
              </div>
              <input
                type="range"
                min={-15}
                max={25}
                step={1}
                value={ticketDeltaPct}
                onChange={(e) => setTicketDeltaPct(Number(e.target.value))}
                className="mt-2 h-2 w-full cursor-pointer accent-violet-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="text-[11px] font-medium text-slate-500">Receita Projetada</div>
              <div className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                {formatCurrencyBRL(simulation.simRevenue)}
              </div>
              <div className={`text-[11px] font-semibold tabular-nums ${simulation.deltaRevenue >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {simulation.deltaRevenue >= 0 ? '+' : ''}
                {formatCurrencyBRL(simulation.deltaRevenue)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="text-[11px] font-medium text-slate-500">Atingimento Projetado</div>
              <div className={`mt-1 text-lg font-bold tabular-nums ${simulation.simAttainment >= 100 ? 'text-emerald-600' : 'text-amber-600'}`}>
                {formatPercent(simulation.simAttainment)}
              </div>
              <div className="text-[11px] text-slate-500 tabular-nums">
                {formatInteger(simulation.simDeals)} contratos
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gráficos */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-7">
          <h3 className="text-sm font-bold text-slate-900">Meta vs. Realizado por Regional (R$ mil)</h3>
          <div className="mt-4 h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={byRegion.map((r) => ({
                  name: r.regionId,
                  Meta: Math.round(r.target / 1000),
                  Realizado: Math.round(r.actual / 1000),
                }))}
                margin={{ top: 8, right: 8, left: 4, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => (v >= 1000 ? `R$${(v / 1000).toFixed(0)}M` : `R$${v}k`)}
                />
                <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Meta" fill="#cbd5e1" radius={[4, 4, 0, 0]} maxBarSize={30} />
                <Bar dataKey="Realizado" fill="#1d4ed8" radius={[4, 4, 0, 0]} maxBarSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-5">
          <h3 className="text-sm font-bold text-slate-900">Evolução da Taxa de Conversão (%)</h3>
          <div className="mt-4 h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyConversion} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis domain={[10, 22]} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                <Tooltip formatter={(v: number) => [formatPercent(v), 'Conversão']} contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                <Line type="monotone" dataKey="conversion" stroke="#059669" strokeWidth={2.5} dot={{ r: 3.5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Tabela */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 p-5">
          <h3 className="text-sm font-bold text-slate-900">Ranking de Atingimento por Regional</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500 uppercase">
              <tr>
                <th className="py-3 pl-5">Regional</th>
                <th className="px-3 py-3 text-right">Leads</th>
                <th className="px-3 py-3 text-right">Conversão</th>
                <th className="px-3 py-3 text-right">Ticket Médio</th>
                <th className="px-3 py-3 text-right">Meta</th>
                <th className="px-3 py-3 text-right">Realizado</th>
                <th className="px-3 py-3 text-right">Atingimento</th>
                <th className="py-3 pr-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {byRegion.map((row) => (
                <tr key={row.regionId} className="hover:bg-slate-50">
                  <td className="py-3 pl-5 font-semibold text-slate-900">{row.regionName}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{formatInteger(row.leads)}</td>
                  <td className="px-3 py-3 text-right font-medium tabular-nums">{formatPercent(row.conversion)}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{formatCurrencyBRL(row.ticket)}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{formatCurrencyBRL(row.target)}</td>
                  <td className="px-3 py-3 text-right font-semibold tabular-nums">{formatCurrencyBRL(row.actual)}</td>
                  <td className="px-3 py-3 text-right font-bold tabular-nums">{formatPercent(row.attainment)}</td>
                  <td className="py-3 pr-5">
                    <StatusBadge status={row.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
