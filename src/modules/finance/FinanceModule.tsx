import { useMemo, useState } from 'react';
import { DollarSign, Download, Filter, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FINANCE_RECORDS, FinanceRecord, SHOWCASE_MONTHS } from '../../data/showcaseData';
import { KpiCard } from '../../components/ui/KpiCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { downloadCsv } from '../../utils/csvExport';
import { formatCurrencyBRL, formatSignedPercent } from '../../utils/formatters';

export function FinanceModule() {
  const [selectedCc, setSelectedCc] = useState<string>('ALL');
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');

  const filtered = useMemo(
    () =>
      FINANCE_RECORDS.filter(
        (r) =>
          (selectedCc === 'ALL' || r.costCenterId === selectedCc) &&
          (selectedMonth === 'ALL' || r.monthKey === selectedMonth),
      ),
    [selectedCc, selectedMonth],
  );

  const summary = useMemo(() => {
    const budget = filtered.reduce((a, r) => a + r.budgetBRL, 0);
    const actual = filtered.reduce((a, r) => a + r.actualBRL, 0);
    const variance = actual - budget;
    const variancePct = budget > 0 ? (variance / budget) * 100 : 0;
    // Projeção de fechamento do semestre (adicionando Dez/26 estimado pela média dos últimos 2 meses)
    const monthsCount = new Set(filtered.map((r) => r.monthKey)).size || 1;
    const monthlyAvgActual = actual / monthsCount;
    const forecastClosing = actual + (selectedMonth === 'ALL' ? monthlyAvgActual * 1.04 : 0);
    return { budget, actual, variance, variancePct, forecastClosing };
  }, [filtered, selectedMonth]);

  const byCostCenter = useMemo(() => {
    const map = new Map<string, FinanceRecord[]>();
    for (const r of filtered) {
      const arr = map.get(r.costCenterId);
      if (arr) arr.push(r);
      else map.set(r.costCenterId, [r]);
    }
    return Array.from(map.values()).map((items) => {
      const budget = items.reduce((a, r) => a + r.budgetBRL, 0);
      const actual = items.reduce((a, r) => a + r.actualBRL, 0);
      const variance = actual - budget;
      const variancePct = budget > 0 ? Number(((variance / budget) * 100).toFixed(1)) : 0;
      const last = items[items.length - 1];
      const status: 'ok' | 'warning' | 'critical' =
        variancePct <= 2 ? 'ok' : variancePct <= 5.5 ? 'warning' : 'critical';

      return {
        id: last.costCenterId,
        name: last.costCenterName,
        shortName: last.costCenterName.split(' ')[0],
        budget,
        actual,
        variance,
        variancePct,
        status,
        note: last.driverNote,
      };
    });
  }, [filtered]);

  const monthlySeries = useMemo(() => {
    const base = SHOWCASE_MONTHS.map((m) => {
      const items = filtered.filter((r) => r.monthKey === m.key);
      const budget = items.reduce((a, r) => a + r.budgetBRL, 0);
      const actual = items.reduce((a, r) => a + r.actualBRL, 0);
      return {
        label: m.label,
        budget: Math.round(budget / 1000),
        actual: Math.round(actual / 1000),
        forecast: null as number | null,
      };
    }).filter((x) => x.budget > 0);

    if (selectedMonth === 'ALL' && base.length >= 2) {
      const last = base[base.length - 1];
      base.push({
        label: 'Dez/26 (Proj.)',
        budget: Math.round(last.budget * 1.02),
        actual: 0,
        forecast: Math.round(last.actual * 1.03),
      });
    }
    return base;
  }, [filtered, selectedMonth]);

  const handleExport = () => {
    downloadCsv(
      'nortesul-financeiro-orcado-realizado.csv',
      [
        { key: 'name', label: 'Centro de Custo' },
        { key: 'budget', label: 'Orcado (R$)' },
        { key: 'actual', label: 'Realizado (R$)' },
        { key: 'variance', label: 'Desvio (R$)' },
        { key: 'variancePct', label: 'Desvio (%)' },
        { key: 'note', label: 'Observacao' },
      ],
      byCostCenter,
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
          <label className="block text-[11px] font-medium text-slate-500">Centro de Custo</label>
          <select
            value={selectedCc}
            onChange={(e) => setSelectedCc(e.target.value)}
            className="mt-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800"
          >
            <option value="ALL">Todos os centros (5)</option>
            <option value="ops">Operações &amp; Atendimento</option>
            <option value="log">Logística &amp; Fretes</option>
            <option value="tech">Tecnologia &amp; Cloud</option>
            <option value="com">Comercial &amp; Marketing</option>
            <option value="adm">Pessoas &amp; Corporativo</option>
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
          label="Orçado (Budget)"
          value={formatCurrencyBRL(summary.budget)}
          sublabel="Base aprovada no período"
          icon={<Wallet className="h-4 w-4" />}
        />
        <KpiCard
          label="Realizado (Actual)"
          value={formatCurrencyBRL(summary.actual)}
          sublabel="Despesa efetiva contabilizada"
          deltaText={formatSignedPercent(summary.variancePct)}
          tone={summary.variancePct <= 1.5 ? 'positive' : summary.variancePct <= 4 ? 'warning' : 'negative'}
          icon={<DollarSign className="h-4 w-4" />}
        />
        <KpiCard
          label="Desvio Financeiro"
          value={`${summary.variance > 0 ? '+' : ''}${formatCurrencyBRL(summary.variance)}`}
          sublabel={summary.variance > 0 ? 'Acima do orçamento' : 'Economia frente ao budget'}
          tone={summary.variance <= 0 ? 'positive' : 'warning'}
          icon={summary.variance <= 0 ? <TrendingDown className="h-4 w-4" /> : <TrendingUp className="h-4 w-4" />}
        />
        <KpiCard
          label="Projeção Fechamento"
          value={formatCurrencyBRL(summary.forecastClosing)}
          sublabel={selectedMonth === 'ALL' ? 'Inclui Dez/26 projetado (+3%)' : 'Recorte mensal selecionado'}
          tone="simulated"
          icon={<TrendingUp className="h-4 w-4" />}
        />
      </section>

      {/* Gráficos */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-7">
          <h3 className="text-sm font-bold text-slate-900">Evolução Mensal &amp; Projeção de Fechamento (R$ mil)</h3>
          <p className="mb-4 text-xs text-slate-500">Comparação mensal Orçado vs. Realizado com estimativa de Dez/26.</p>
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={monthlySeries} margin={{ top: 8, right: 8, left: -6, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => `R$${v}k`} />
                <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="budget" name="Orçado (R$k)" fill="#cbd5e1" radius={[4, 4, 0, 0]} maxBarSize={26} />
                <Bar dataKey="actual" name="Realizado (R$k)" fill="#1d4ed8" radius={[4, 4, 0, 0]} maxBarSize={26} />
                <Bar dataKey="forecast" name="Projeção Dez (R$k)" fill="#7c3aed" radius={[4, 4, 0, 0]} maxBarSize={26} />
                <Line type="monotone" dataKey="budget" name="Linha Budget" stroke="#64748b" strokeDasharray="3 3" dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-5">
          <h3 className="text-sm font-bold text-slate-900">Desvio (%) por Centro de Custo</h3>
          <p className="mb-4 text-xs text-slate-500">Valores negativos representam economia frente ao orçado.</p>
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCostCenter} layout="vertical" margin={{ top: 8, right: 16, left: 12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={(v) => `${v}%`} />
                <YAxis type="category" dataKey="shortName" tick={{ fontSize: 11, fill: '#334155' }} width={86} />
                <Tooltip formatter={(v: number) => [`${v}%`, 'Desvio']} contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                <Bar dataKey="variancePct" name="Desvio (%)" fill="#1d4ed8" radius={[0, 4, 4, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Tabela */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 p-5">
          <h3 className="text-sm font-bold text-slate-900">Detalhamento Orçado vs. Realizado por Centro de Custo</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500 uppercase">
              <tr>
                <th className="py-3 pl-5">Centro de Custo</th>
                <th className="px-3 py-3 text-right">Orçado</th>
                <th className="px-3 py-3 text-right">Realizado</th>
                <th className="px-3 py-3 text-right">Desvio (R$)</th>
                <th className="px-3 py-3 text-right">Desvio (%)</th>
                <th className="px-3 py-3">Status</th>
                <th className="py-3 pr-5">Justificativa Principal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {byCostCenter.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="py-3 pl-5 font-semibold text-slate-900">{row.name}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{formatCurrencyBRL(row.budget)}</td>
                  <td className="px-3 py-3 text-right font-semibold tabular-nums">{formatCurrencyBRL(row.actual)}</td>
                  <td className={`px-3 py-3 text-right font-semibold tabular-nums ${row.variance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {row.variance > 0 ? '+' : ''}
                    {formatCurrencyBRL(row.variance)}
                  </td>
                  <td className="px-3 py-3 text-right font-semibold tabular-nums">{formatSignedPercent(row.variancePct)}</td>
                  <td className="px-3 py-3">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="py-3 pr-5 text-slate-600">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
