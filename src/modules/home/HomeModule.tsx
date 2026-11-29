import {
  Activity,
  ArrowRight,
  BarChart3,
  Bot,
  Calculator,
  CheckCircle2,
  Cpu,
  Database,
  DollarSign,
  Globe,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Truck,
  Users,
} from 'lucide-react';
import { MODULES, ModuleId } from '../../types/navigation';

interface HomeModuleProps {
  onSelectModule: (id: ModuleId, options?: { focusSimulator?: boolean }) => void;
}

const ICONS: Record<ModuleId, React.ReactNode> = {
  home: null,
  capacity: <Activity className="h-5 w-5" />,
  decisions: <Scale className="h-5 w-5" />,
  logistics: <Truck className="h-4 w-4" />,
  finance: <DollarSign className="h-4 w-4" />,
  commercial: <BarChart3 className="h-4 w-4" />,
  hr: <Users className="h-4 w-4" />,
};

export function HomeModule({ onSelectModule }: HomeModuleProps) {
  const coreModule = MODULES.find((m) => m.id === 'capacity')!;
  const showcaseModules = MODULES.filter((m) => m.category === 'showcase');

  return (
    <div className="space-y-6">
      {/* Hero Banner focado no diferencial técnico em 15 segundos */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 p-6 text-white shadow-sm sm:p-8">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-blue-600/25 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative max-w-4xl">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-blue-200">
            <Sparkles className="h-3.5 w-3.5" />
            Adriano Marenoski • WFM, Capacity Planning &amp; Operations Analytics
          </div>

          <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
            Motor de dimensionamento WFM (Erlang A/C) para operações híbridas com IA e humanos
          </h2>

          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Portfólio técnico focado em decisões reais de Workforce Management: cálculo de filas por
            intervalo de 30 minutos validado contra tabelas de referência, simulação do impacto da
            contenção por IA no TMA dos casos escalados e documentação aberta das premissas, limites
            e testes do modelo.
          </p>

          {/* 3 Provas Rápidas */}
          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/5 p-3">
              <Calculator className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
              <div className="text-xs">
                <div className="font-semibold text-white">Erlang A &amp; C por intervalo</div>
                <div className="mt-0.5 text-slate-300">
                  24 faixas de 30 min, estável em 500+ agentes e 16 testes em Vitest.
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/5 p-3">
              <Bot className="mt-0.5 h-4 w-4 shrink-0 text-indigo-300" />
              <div className="text-xs">
                <div className="font-semibold text-white">Contenção por IA + TMA real</div>
                <div className="mt-0.5 text-slate-300">
                  Bot retém casos simples; TMA humano sobe nos contatos escalados.
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/5 p-3">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <div className="text-xs">
                <div className="font-semibold text-white">Decisões &amp; Validação abertas</div>
                <div className="mt-0.5 text-slate-300">
                  Premissas, limites conhecidos e bug real pego na revisão dos agentes.
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={() => onSelectModule('capacity', { focusSimulator: true })}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-violet-500"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Testar Simulador Erlang + IA
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              onClick={() => onSelectModule('decisions')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
            >
              <Scale className="h-4 w-4 text-emerald-400" />
              Ler Decisões &amp; Premissas
            </button>

            <button
              onClick={() => onSelectModule('capacity')}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              Ver Painel Executivo Completo
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Módulo Carro-Chefe */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold tracking-wide text-slate-900 uppercase">
            Projeto principal
          </h3>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            100% dados sintéticos (NorteSul Operações)
          </span>
        </div>

        <div
          onClick={() => onSelectModule('capacity')}
          className="group cursor-pointer rounded-2xl border border-blue-200 bg-gradient-to-br from-white via-white to-blue-50/60 p-6 shadow-xs transition-all hover:border-blue-400 hover:shadow-md"
        >
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white shadow-xs">
                <Activity className="h-6 w-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-lg font-bold text-slate-900">{coreModule.title}</h4>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-600/20">
                    Motor Erlang A/C + IA
                  </span>
                </div>
                <p className="mt-1.5 max-w-2xl text-sm text-slate-600">{coreModule.description}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 rounded-md bg-violet-50 px-2 py-1 font-medium text-violet-700">
                    Erlang A &amp; C • 24 intervalos de 30 min
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-1 font-medium text-indigo-700">
                    Contenção por IA + TMA complexo
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 font-medium">
                    4 Unidades × 4 Operações • 6 meses
                  </span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-blue-700 transition-transform group-hover:translate-x-0.5">
              Abrir módulo
              <ArrowRight className="h-4 w-4" />
            </div>
          </div>
        </div>
      </section>

      {/* Arquitetura Real em 3 blocos */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-bold tracking-wide text-slate-900 uppercase">
              Como roda em produção (além da demo estática)
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              No ambiente corporativo, esta mesma camada web consome pipelines próprios em Python +
              SQL Server / DW sem exigir licenças extras de BI.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white">
              <Database className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900">1. Banco de dados / DW</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Conecta ao banco já existente (SQL Server, PostgreSQL, BigQuery ou Snowflake) para
                consolidar escalas, volumes, apontamentos e metas.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white">
              <Cpu className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900">2. ETL Próprio &amp; Regras</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Pipelines automatizados com validação de integridade, fechamento mensal auditável e
                publicação segura.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <Globe className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900">3. Web Apps interativos</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Simuladores de cenário, alertas de desvio e exportação CSV rodando direto no
                navegador.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Outras áreas (secundário e compacto para não diluir o foco em WFM) */}
      <section className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5">
        <div className="mb-3">
          <h3 className="text-xs font-bold tracking-wide text-slate-500 uppercase">
            Demos secundárias (mesma arquitetura aplicada a outras áreas)
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {showcaseModules.map((mod) => (
            <button
              key={mod.id}
              onClick={() => onSelectModule(mod.id)}
              className="group flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-left transition-all hover:border-slate-300 hover:shadow-xs"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition-colors group-hover:bg-blue-50 group-hover:text-blue-700">
                {ICONS[mod.id]}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h4 className="truncate text-xs font-bold text-slate-900">{mod.title}</h4>
                  {mod.badge && (
                    <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                      {mod.badge}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-slate-500">
                  {mod.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
