import {
  Activity,
  ArrowRight,
  BarChart3,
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
  onSelectModule: (id: ModuleId) => void;
}

const ICONS: Record<ModuleId, React.ReactNode> = {
  home: null,
  capacity: <Activity className="h-5 w-5" />,
  decisions: <Scale className="h-5 w-5" />,
  logistics: <Truck className="h-5 w-5" />,
  finance: <DollarSign className="h-5 w-5" />,
  commercial: <BarChart3 className="h-5 w-5" />,
  hr: <Users className="h-5 w-5" />,
};

export function HomeModule({ onSelectModule }: HomeModuleProps) {
  const coreModule = MODULES.find((m) => m.id === 'capacity')!;
  const showcaseModules = MODULES.filter((m) => m.category === 'showcase');

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 p-6 text-white shadow-sm sm:p-8">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-blue-600/25 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-blue-200">
            <Sparkles className="h-3.5 w-3.5" />
            Portfólio • Adriano Marenoski
          </div>

          <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
            Aplicações analíticas na web sem custo extra com ferramentas externas
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            Este hub mostra na prática o tipo de sistema analítico que projeto e entrego conduzindo
            agentes de IA com método. O modelo se adapta à infraestrutura que a empresa já tem (
            <strong className="font-semibold text-white">
              bancos relacionais ou em nuvem, ETL próprio e Web Apps
            </strong>
            ), com filtros cruzados, abertura de desvios e simuladores sob medida. Onde houver uma
            stack mais ampla disponível, o mesmo método permite ir ainda além.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={() => onSelectModule('capacity')}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-500"
            >
              Explorar Operações &amp; Capacity
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              onClick={() => onSelectModule('decisions')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
            >
              <Scale className="h-4 w-4 text-emerald-400" />
              Decisões &amp; Premissas
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs text-slate-300">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              Acesso aberto • Dados 100% sintéticos (NorteSul Operações)
            </span>
          </div>
        </div>
      </section>

      {/* Arquitetura Real em 3 blocos */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-bold tracking-wide text-slate-900 uppercase">
              Como funciona em produção
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Aqui a interface roda no navegador com dados fictícios. No ambiente corporativo, os
              mesmos painéis consomem bases atualizadas via ETL.
            </p>
          </div>
          <span className="inline-flex w-fit items-center rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
            Sem custo extra com ferramentas externas
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white">
              <Database className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900">1. Banco de dados / DW</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Conecta ao banco que a empresa já usa (SQL Server, PostgreSQL, BigQuery, Snowflake
                ou DW em nuvem), consolidando fatos, escalas, volumes e metas.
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
                Pipelines automatizados com validação de integridade, histórico mensal fechado e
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
                Telas web com simuladores de cenário, alertas de desvio e exportação para Excel no
                desktop e no celular.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Módulo Carro-Chefe */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold tracking-wide text-slate-900 uppercase">
            Módulo principal
          </h3>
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
                    Disponível agora
                  </span>
                </div>
                <p className="mt-1.5 max-w-2xl text-sm text-slate-600">{coreModule.description}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 font-medium">
                    4 Unidades × 4 Operações
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 font-medium">
                    6 meses de histórico diário
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-violet-50 px-2 py-1 font-medium text-violet-700">
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Simulador &ldquo;E se?&rdquo; em tempo real
                  </span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-blue-700 group-hover:translate-x-0.5 transition-transform">
              Abrir painel
              <ArrowRight className="h-4 w-4" />
            </div>
          </div>
        </div>
      </section>

      {/* Módulos de Vitrine */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold tracking-wide text-slate-900 uppercase">
              Outras áreas no mesmo padrão
            </h3>
            <p className="text-xs text-slate-500">
              Exemplos de como a mesma estrutura se adapta a outras frentes, todos com filtros e
              exportação CSV.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {showcaseModules.map((mod) => (
            <button
              key={mod.id}
              onClick={() => onSelectModule(mod.id)}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left shadow-xs transition-all hover:border-slate-300 hover:shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700 group-hover:bg-blue-50 group-hover:text-blue-700 transition-colors">
                    {ICONS[mod.id]}
                  </div>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                    {mod.badge}
                  </span>
                </div>
                <h4 className="mt-4 text-sm font-bold text-slate-900">{mod.title}</h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{mod.description}</p>
              </div>

              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 group-hover:translate-x-0.5 transition-transform">
                Abrir módulo
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
