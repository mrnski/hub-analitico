import {
  Activity,
  ArrowRight,
  BarChart3,
  DollarSign,
  Layers,
  SlidersHorizontal,
  TerminalSquare,
  Truck,
  Users,
} from 'lucide-react';
import { ModuleId } from '../../types/navigation';

interface ProjectsModuleProps {
  onSelectModule: (id: ModuleId, options?: { focusSimulator?: boolean }) => void;
}

const OTHER_DEMOS: {
  id: ModuleId;
  title: string;
  pitch: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'logistics',
    title: 'Logística & Entregas',
    pitch: 'Descubra onde os pedidos atrasam, qual centro está sobrecarregado e qual rota derruba o prazo.',
    icon: <Truck className="h-4 w-4" />,
  },
  {
    id: 'finance',
    title: 'Financeiro & Custos',
    pitch: 'Compare orçado e realizado por centro de custo e enxergue desvios antes do fechamento do mês.',
    icon: <DollarSign className="h-4 w-4" />,
  },
  {
    id: 'commercial',
    title: 'Comercial & Metas',
    pitch: 'Acompanhe conversão e ticket médio por regional e simule o que falta para bater a meta.',
    icon: <BarChart3 className="h-4 w-4" />,
  },
  {
    id: 'hr',
    title: 'Pessoas & RH',
    pitch: 'Veja absenteísmo, turnover e distribuição por turno para agir antes que a falta de gente vire crise.',
    icon: <Users className="h-4 w-4" />,
  },
];

export function ProjectsModule({ onSelectModule }: ProjectsModuleProps) {
  return (
    <div className="space-y-6">
      {/* Introdução curta */}
      <section className="max-w-3xl">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          Projetos em destaque
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          Cada projeto aqui nasceu de uma dor concreta de operação. Escolha um para testar no
          navegador ou ver como funciona na rotina real.
        </p>
      </section>

      {/* 2 Projetos Principais */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Card 1: Planejamento de Capacidade + IA */}
        <article className="flex flex-col justify-between rounded-2xl border border-blue-200 bg-gradient-to-br from-white via-white to-blue-50/50 p-6 shadow-xs transition-all hover:border-blue-300 hover:shadow-md">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-700 text-white shadow-xs">
                <Activity className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-600/20">
                Interativo no navegador
              </span>
            </div>

            <h3 className="mt-4 text-lg font-bold text-slate-900">
              Planejamento de Capacidade com IA e Humanos
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              O prazo de atendimento caiu numa unidade: foi pico de demanda, falta de gente ou
              chamados mais longos? Aqui você decompõe o desvio e simula o que muda antes de
              contratar ou mexer na escala.
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Também dá para testar o efeito de colocar um bot na linha de frente: ele absorve os
              casos simples, mas os difíceis sobram para a equipe humana e o tempo de atendimento
              sobe. O simulador mostra esse impacto no time, no abandono e no custo mensal.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-blue-100 pt-4">
            <button
              onClick={() => onSelectModule('capacity', { focusSimulator: true })}
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-700"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Abrir Simulador
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => onSelectModule('capacity')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Ver Painel Completo
            </button>
          </div>
        </article>

        {/* Card 2: Console de Operação ETL */}
        <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:border-slate-300 hover:shadow-md">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
                <TerminalSquare className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                Em uso real · Prints tratados
              </span>
            </div>

            <h3 className="mt-4 text-lg font-bold text-slate-900">
              Central de Rotinas e Bases (ETL)
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Nem toda operação tem API aberta ou acesso direto aos sistemas de origem. Quando os
              números ficam espalhados em portais web e relatórios manuais, foi com esse desafio em
              mente que surgiu a necessidade desse orquestrador, ele faz o ambiente limitado
              funcionar de forma confiável no dia a dia.
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Ele reúne a coleta automatizada (inclusive via web scraping controlado), o disparo da
              rotina diária, agendamentos e consultas rápidas para Excel com histórico completo para
              saber na hora onde algo travou.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-4">
            <button
              onClick={() => onSelectModule('etl-console')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Ver telas e como funciona
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <span className="text-[11px] text-slate-400">5 telas reais censuradas</span>
          </div>
        </article>
      </section>

      {/* Outras áreas no mesmo padrão */}
      <section className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5">
        <div className="mb-3.5 flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Outras áreas no mesmo modelo</h3>
            <p className="text-xs text-slate-500">
              Demos interativas mostrando a mesma base aplicada a outros problemas de negócio.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {OTHER_DEMOS.map((demo) => (
            <button
              key={demo.id}
              onClick={() => onSelectModule(demo.id)}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 text-left transition-all hover:border-blue-300 hover:shadow-xs"
            >
              <div>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700 transition-colors group-hover:bg-blue-50 group-hover:text-blue-700">
                  {demo.icon}
                </div>
                <h4 className="mt-3 text-sm font-bold text-slate-900">{demo.title}</h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{demo.pitch}</p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                Abrir demo
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Ponte para o Ato 3: Arquitetura */}
      <section className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <div className="text-sm font-semibold text-slate-900">
            Quer entender o que sustenta esses projetos por baixo dos panos?
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Em Arquitetura de Produção eu explico o fluxo real de dados, a matemática das filas e
            como valido o código.
          </p>
        </div>
        <button
          onClick={() => onSelectModule('architecture')}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100"
        >
          <Layers className="h-3.5 w-3.5 text-blue-700" />
          Ir para Arquitetura
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </section>
    </div>
  );
}
