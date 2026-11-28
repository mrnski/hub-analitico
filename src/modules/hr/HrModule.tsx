import { useMemo, useState } from 'react';
import { Briefcase, Download, Filter, UserMinus, UserX, Users } from 'lucide-react';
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
import { HR_RECORDS, HrRecord, SHOWCASE_MONTHS } from '../../data/showcaseData';
import { KpiCard } from '../../components/ui/KpiCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { downloadCsv } from '../../utils/csvExport';
import { formatDecimal, formatInteger, formatPercent } from '../../utils/formatters';

export function HrModule() {
  const [selectedSite, setSelectedSite] = useState<string>('ALL');
  const [selectedArea, setSelectedArea] = useState<string>('ALL');

  const filtered = useMemo(
    () =>
      HR_RECORDS.filter(
        (r) =>
          (selectedSite === 'ALL' || r.siteId === selectedSite) &&
          (selectedArea === 'ALL' || r.area === selectedArea),
      ),
    [selectedSite, selectedArea],
  );

  // Snapshot do mês mais recente (Nov/26) para HC ativo e distribuição de turno
  const latestMonthRows = useMemo(() => filtered.filter((r) => r.monthKey === '2026-11'), [filtered]);

  const summary = useMemo(() => {
    const activeHc = latestMonthRows.reduce((a, r) => a + r.activeHc, 0);
    const openPositions = latestMonthRows.reduce((a, r) => a + r.openPositions, 0);
    const totalHcWeight = filtered.reduce((a, r) => a + r.activeHc, 0) || 1;
    const avgAbs = filtered.reduce((a, r) => a + r.absPct * r.activeHc, 0) / totalHcWeight;
    const avgVolTo = filtered.reduce((a, r) => a + r.voluntaryTurnoverPct * r.activeHc, 0) / totalHcWeight;
    const avgInvTo = filtered.reduce((a, r) => a + r.involuntaryTurnoverPct * r.activeHc, 0) / totalHcWeight;
    const avgTenure =
      latestMonthRows.reduce((a, r) => a + r.avgTenureMonths * r.activeHc, 0) / Math.max(1, activeHc);

    return {
      activeHc,
      openPositions,
      avgAbs,
      avgTurnover: avgVolTo + avgInvTo,
      avgVolTo,
      avgInvTo,
      avgTenure,
    };
  }, [filtered, latestMonthRows]);

  const monthlyTurnover = useMemo(() => {
    return SHOWCASE_MONTHS.map((m) => {
      const items = filtered.filter((r) => r.monthKey === m.key);
      const hc = items.reduce((a, r) => a + r.activeHc, 0) || 1;
      return {
        label: m.label,
        voluntario: Number((items.reduce((a, r) => a + r.voluntaryTurnoverPct * r.activeHc, 0) / hc).toFixed(1)),
        involuntario: Number((items.reduce((a, r) => a + r.involuntaryTurnoverPct * r.activeHc, 0) / hc).toFixed(1)),
        abs: Number((items.reduce((a, r) => a + r.absPct * r.activeHc, 0) / hc).toFixed(1)),
      };
    });
  }, [filtered]);

  const shiftDistribution = useMemo(() => {
    return [
      { turno: 'Manhã', hc: latestMonthRows.reduce((a, r) => a + r.shiftMorning, 0) },
      { turno: 'Tarde', hc: latestMonthRows.reduce((a, r) => a + r.shiftAfternoon, 0) },
      { turno: 'Noite', hc: latestMonthRows.reduce((a, r) => a + r.shiftNight, 0) },
      { turno: 'Adm / Com', hc: latestMonthRows.reduce((a, r) => a + r.shiftAdmin, 0) },
    ];
  }, [latestMonthRows]);

  const tableRows = useMemo(() => {
    const map = new Map<string, HrRecord[]>();
    for (const r of filtered) {
      const key = `${r.siteId}::${r.area}`;
      const arr = map.get(key);
      if (arr) arr.push(r);
      else map.set(key, [r]);
    }
    return Array.from(map.values()).map((items) => {
      const latest = items[items.length - 1];
      const avgAbs = items.reduce((a, r) => a + r.absPct, 0) / items.length;
      const avgTurnover =
        items.reduce((a, r) => a + r.voluntaryTurnoverPct + r.involuntaryTurnoverPct, 0) / items.length;
      const status: 'ok' | 'warning' | 'critical' =
        avgTurnover <= 3.0 && avgAbs <= 5.5 ? 'ok' : avgTurnover <= 4.2 && avgAbs <= 6.8 ? 'warning' : 'critical';

      return {
        id: `${latest.siteId}-${latest.area}`,
        siteName: latest.siteName,
        area: latest.area,
        activeHc: latest.activeHc,
        openPositions: latest.openPositions,
        absPct: Number(avgAbs.toFixed(1)),
        turnoverPct: Number(avgTurnover.toFixed(1)),
        tenure: latest.avgTenureMonths,
        status,
      };
    });
  }, [filtered]);

  const handleExport = () => {
    downloadCsv(
      'nortesul-rh-pessoas.csv',
      [
        { key: 'siteName', label: 'Unidade' },
        { key: 'area', label: 'Area' },
        { key: 'activeHc', label: 'HC Ativo' },
        { key: 'openPositions', label: 'Vagas Abertas' },
        { key: 'absPct', label: 'Absenteismo (%)' },
        { key: 'turnoverPct', label: 'Turnover Mensal (%)' },
        { key: 'tenure', label: 'Tempo Medio Casa (meses)' },
      ],
      tableRows,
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
          <label className="block text-[11px] font-medium text-slate-500">Unidade</label>
          <select
            value={selectedSite}
            onChange={(e) => setSelectedSite(e.target.value)}
            className="mt-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800"
          >
            <option value="ALL">Todas as unidades (4)</option>
            <option value="SPO">São Paulo</option>
            <option value="CTB">Curitiba</option>
            <option value="BHZ">Belo Horizonte</option>
            <option value="REC">Recife</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500">Área</label>
          <select
            value={selectedArea}
            onChange={(e) => setSelectedArea(e.target.value)}
            className="mt-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800"
          >
            <option value="ALL">Todas as áreas (4)</option>
            <option value="Operações">Operações</option>
            <option value="Logística">Logística</option>
            <option value="Comercial">Comercial</option>
            <option value="Corporativo">Corporativo</option>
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
          label="Headcount Ativo"
          value={formatInteger(summary.activeHc)}
          sublabel={`${formatInteger(summary.openPositions)} vagas abertas (Nov/26)`}
          icon={<Users className="h-4 w-4" />}
        />
        <KpiCard
          label="Absenteísmo Médio"
          value={formatPercent(summary.avgAbs)}
          sublabel="Média ponderada 6 meses"
          tone={summary.avgAbs <= 5.2 ? 'positive' : summary.avgAbs <= 6.2 ? 'warning' : 'negative'}
          icon={<UserMinus className="h-4 w-4" />}
        />
        <KpiCard
          label="Turnover Mensal"
          value={formatPercent(summary.avgTurnover)}
          sublabel={`Vol.: ${formatPercent(summary.avgVolTo)} • Invol.: ${formatPercent(summary.avgInvTo)}`}
          tone={summary.avgTurnover <= 3.0 ? 'positive' : summary.avgTurnover <= 3.8 ? 'warning' : 'negative'}
          icon={<UserX className="h-4 w-4" />}
        />
        <KpiCard
          label="Tempo Médio de Casa"
          value={`${formatDecimal(summary.avgTenure)} m`}
          sublabel="Retenção média da base ativa"
          icon={<Briefcase className="h-4 w-4" />}
        />
      </section>

      {/* Gráficos */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-7">
          <h3 className="text-sm font-bold text-slate-900">Turnover (Voluntário vs. Involuntário) &amp; Absenteísmo</h3>
          <div className="mt-4 h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={monthlyTurnover} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="voluntario" stackId="to" name="Turnover Voluntário (%)" fill="#1d4ed8" maxBarSize={28} />
                <Bar dataKey="involuntario" stackId="to" name="Turnover Involuntário (%)" fill="#94a3b8" radius={[4, 4, 0, 0]} maxBarSize={28} />
                <Line type="monotone" dataKey="abs" name="Absenteísmo (%)" stroke="#d97706" strokeWidth={2.5} dot={{ r: 3 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-5">
          <h3 className="text-sm font-bold text-slate-900">Distribuição de Headcount por Turno (Nov/26)</h3>
          <div className="mt-4 h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={shiftDistribution} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="turno" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                <Bar dataKey="hc" name="Colaboradores" fill="#0f172a" radius={[6, 6, 0, 0]} maxBarSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Tabela */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 p-5">
          <h3 className="text-sm font-bold text-slate-900">Quadro de Pessoas por Unidade &amp; Área</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500 uppercase">
              <tr>
                <th className="py-3 pl-5">Unidade / Área</th>
                <th className="px-3 py-3 text-right">HC Ativo</th>
                <th className="px-3 py-3 text-right">Vagas Abertas</th>
                <th className="px-3 py-3 text-right">Absenteísmo</th>
                <th className="px-3 py-3 text-right">Turnover Mensal</th>
                <th className="px-3 py-3 text-right">Tempo de Casa</th>
                <th className="py-3 pr-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tableRows.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="py-3 pl-5">
                    <div className="font-semibold text-slate-900">{row.area}</div>
                    <div className="text-[11px] text-slate-500">{row.siteName}</div>
                  </td>
                  <td className="px-3 py-3 text-right font-semibold tabular-nums">{formatInteger(row.activeHc)}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{row.openPositions}</td>
                  <td className="px-3 py-3 text-right font-medium tabular-nums">{formatPercent(row.absPct)}</td>
                  <td className="px-3 py-3 text-right font-semibold tabular-nums">{formatPercent(row.turnoverPct)}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{formatDecimal(row.tenure)} meses</td>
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
