import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Cpu,
  Database,
  FlaskConical,
  Globe,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { ModuleId } from '../../types/navigation';

export type ArchitectureTab = 'production' | 'validation';

interface ArchitectureModuleProps {
  initialTab?: ArchitectureTab;
  onSelectModule: (id: ModuleId, options?: { focusSimulator?: boolean }) => void;
}

const BENCHMARK_ROWS = [
  {
    scenario: 'Caso analítico exato (A = 1, N = 2, TMA = 180s, meta 20s)',
    model: 'Erlang C',
    expected: 'Pw = 33,33% · SL = 70,17% · ASA = 60,0s',
    check: '10 casas decimais',
  },
  {
    scenario: '100 chamadas em 30 min, TMA = 180s (A = 10), meta 80/20',
    model: 'Erlang C',
    expected: '13 agentes: 79,56% · 14 agentes: 88,84%',
    check: 'Conferido na fórmula direta',
  },
  {
    scenario: '150 chamadas em 30 min, TMA = 300s (A = 25), meta 80/20',
    model: 'Erlang C',
    expected: '29 agentes: 73,88% · 30 agentes: 82,09%',
    check: 'Conferido na fórmula direta',
  },
  {
    scenario: 'Operação grande (A = 450, N = 475, onde 475! estoura float64)',
    model: 'Erlang C',
    expected: 'Sem NaN ou Infinity; SL estável',
    check: 'Recorrência de Erlang B',
  },
  {
    scenario: 'Paciência muito alta (A = 10, N = 14, paciência = 1.000.000s)',
    model: 'Erlang A -> C',
    expected: 'Abandono < 0,1%; métricas convergem para Erlang C',
    check: 'Erro menor que 0,001',
  },
  {
    scenario: 'Fila sobrecarregada (A = 20, N = 15, paciência = 90s)',
    model: 'Erlang A',
    expected: 'Abandono > 25% e ocupação × N = A × (1 - abandono)',
    check: 'Conservação de fluxo (8 casas)',
  },
];

export function ArchitectureModule({
  initialTab = 'production',
  onSelectModule,
}: ArchitectureModuleProps) {
  const [activeTab, setActiveTab] = useState<ArchitectureTab>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  return (
    <div className="space-y-6">
      {/* Cabeçalho + seletor de aba */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              <Layers className="h-3.5 w-3.5 text-blue-700" />
              Arquitetura de Produção
            </div>
            <h2 className="mt-3 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Como os projetos funcionam por dentro, sem complicar a conversa
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Dividi esta parte em duas abas: primeiro o fluxo real do banco até a tela, depois as
              premissas matemáticas do simulador e como eu testo o que os agentes de código geram.
            </p>
          </div>

          <div className="inline-flex shrink-0 rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs">
            <button
              onClick={() => setActiveTab('production')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-semibold transition-colors ${
                activeTab === 'production'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Cpu className="h-3.5 w-3.5" />
              Fluxo em Produção
            </button>
            <button
              onClick={() => setActiveTab('validation')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-semibold transition-colors ${
                activeTab === 'validation'
                  ? 'bg-violet-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FlaskConical className="h-3.5 w-3.5" />
              Modelo, Limites &amp; Validação
            </button>
          </div>
        </div>
      </section>

      {/* ABA 1: Fluxo em Produção */}
      {activeTab === 'production' && (
        <div className="space-y-5">
          <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                <Database className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-sm font-bold text-slate-900">1. O banco que já existe</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Tudo começa nos dados que a empresa já paga para manter, seja SQL Server,
                PostgreSQL, BigQuery ou Snowflake. A camada de banco guarda escalas, apontamentos,
                volumes, metas e visões fechadas por mês para ninguém brigar por número diferente na
                reunião.
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-white">
                <Cpu className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-sm font-bold text-slate-900">2. Motor de ETL em Python</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                As cargas rodam a partir de um aplicativo desktop em Python conectado ao banco. Ele
                valida o formato dos arquivos antes de gravar, registra histórico completo de cada
                execução e separa a rotina diária do reprocessamento de meses fechados.
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <Globe className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-sm font-bold text-slate-900">3. Telas web sob medida</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Depois que o dado está tratado, ele alimenta aplicações web leves (como Apps Script
                interno ou front-end estático) com filtros cruzados, simuladores de cenário e
                exportação para Excel em um clique. Em estruturas enxutas, isso roda sem custo extra
                com licenças externas.
              </p>
            </article>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="text-base font-bold text-slate-900">
              Travas de segurança e operação no mundo real
            </h3>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
              Em ambiente corporativo monitorado, automação mal feita vira problema rápido com TI e
              Segurança da Informação. Por isso o desenho segue quatro regras fixas:
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs leading-relaxed text-slate-700">
                <div className="font-bold text-slate-900">Nada roda escondido</div>
                <p className="mt-1">
                  O motor só fica ativo enquanto o aplicativo está aberto. Fechar o programa encerra
                  qualquer processo filho, sem serviços invisíveis nem tarefas soltas no Windows.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs leading-relaxed text-slate-700">
                <div className="font-bold text-slate-900">Uma única máquina dispara a agenda</div>
                <p className="mt-1">
                  Mesmo com código sincronizado em nuvem corporativa, só a máquina configurada
                  dispara agendamentos. Cada horário roda uma vez, e falhas de login nunca ficam
                  tentando sozinhas.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs leading-relaxed text-slate-700">
                <div className="font-bold text-slate-900">Separação entre diário e histórico</div>
                <p className="mt-1">
                  A carga do dia mexe apenas no mês corrente em diante. Refazer um mês fechado exige
                  comando explícito de reprocessamento, evitando alterações acidentais em números já
                  reportados.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs leading-relaxed text-slate-700">
                <div className="font-bold text-slate-900">Sobre este portfólio público</div>
                <p className="mt-1">
                  Os painéis interativos aqui rodam 100% no navegador com dados sintéticos da empresa
                  fictícia NorteSul Operações. Os prints do console de ETL foram censurados antes de
                  subir.
                </p>
              </div>
            </div>
          </section>

          <section className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-violet-200 bg-violet-50/40 p-5 sm:flex-row sm:items-center">
            <div>
              <div className="text-sm font-semibold text-slate-900">
                Quer ver a matemática do simulador e os testes automatizados?
              </div>
              <p className="mt-0.5 text-xs text-slate-600">
                Na segunda aba eu mostro as fórmulas de Erlang A e C, os limites do modelo e um erro
                real pego na validação.
              </p>
            </div>
            <button
              onClick={() => setActiveTab('validation')}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-700"
            >
              Abrir Modelo, Limites &amp; Validação
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </section>
        </div>
      )}

      {/* ABA 2: Modelo, Limites & Validação */}
      {activeTab === 'validation' && (
        <div className="space-y-5">
          {/* Premissas */}
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Calculator className="h-4 w-4 text-blue-700" />
                Por que Erlang A como padrão
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                O Erlang C clássico assume que ninguém desliga o telefone enquanto espera. Quando a
                demanda passa da capacidade da equipe, a conta quebra e o modelo tende a pedir mais
                gente do que a operação realmente precisa.
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                O Erlang A inclui a paciência média de quem espera na fila e calcula o abandono
                real. Mantive a chave para alternar entre Erlang A e Erlang C no simulador para
                facilitar a comparação direta.
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="text-sm font-bold text-slate-900">
                Cálculo por intervalo de 30 minutos
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Dimensionar pela média do dia esconde os horários de pico. O motor divide o volume
                diário em 24 intervalos de 30 minutos (das 08h às 19h30), encontra o menor número de
                posições que bate o SLA com teto de 85% de ocupação e converte isso em headcount
                escalado usando as horas produtivas e o absenteísmo.
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Para não estourar fatorial em filas grandes (acima de 170 agentes), o código em{' '}
                <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">
                  src/utils/erlang.ts
                </code>{' '}
                usa recorrência de Erlang B e normalização em log-space.
              </p>
            </article>

            <article className="rounded-2xl border border-indigo-200/80 bg-indigo-50/30 p-5 shadow-xs md:col-span-2">
              <div className="text-sm font-bold text-slate-900">
                Como o bot mexe no TMA da equipe humana
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Bots resolvem primeiro os contatos curtos e repetitivos. O que escala para o time
                humano concentra as exceções, então o TMA humano sobe. Como ponto de partida, o
                simulador assume que o volume retido pela IA tinha TMA equivalente a 55% da média
                geral, aplicando{' '}
                <code className="rounded bg-white px-1.5 py-0.5 text-[11px] font-semibold text-indigo-900">
                  TMA_esc = TMA_base × (1 - 0,55c) / (1 - c)
                </code>{' '}
                (com 40% de contenção, o TMA humano sobe 30%). Quem usa pode ajustar esse percentual
                livremente no slider.
              </p>
            </article>
          </section>

          {/* Limites conhecidos */}
          <section className="rounded-2xl border border-amber-200/90 bg-amber-50/40 p-5 shadow-xs">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-700" />
              <h3 className="text-sm font-bold text-slate-900">
                Limites conhecidos (onde o modelo simplifica)
              </h3>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
              <p className="rounded-xl border border-amber-200/70 bg-white p-3.5 text-xs leading-relaxed text-slate-700">
                Picos sincronizados, como queda de aplicativo ou disparo em massa, têm variância
                maior do que a chegada Poisson assumida pelo Erlang.
              </p>
              <p className="rounded-xl border border-amber-200/70 bg-white p-3.5 text-xs leading-relaxed text-slate-700">
                Cada faixa de 30 minutos é calculada de forma independente, sem carregar fila
                acumulada de um intervalo para o próximo.
              </p>
              <p className="rounded-xl border border-amber-200/70 bg-white p-3.5 text-xs leading-relaxed text-slate-700">
                Filas assíncronas (backoffice) e chats com múltiplos atendimentos simultâneos pedem
                modelagem própria em produção; aqui entram no consolidado como aproximação.
              </p>
              <p className="rounded-xl border border-amber-200/70 bg-white p-3.5 text-xs leading-relaxed text-slate-700">
                O shrinkage considera absenteísmo e horas líquidas produtivas sem abrir pausas,
                férias e treinamentos em controles separados.
              </p>
            </div>
          </section>

          {/* Validação e benchmarks */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Como eu validei o que os agentes produziram
                </h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  Nenhuma fórmula entrou por aparência. Os 16 testes em{' '}
                  <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">vitest</code>{' '}
                  conferem o motor contra contas diretas e propriedades matemáticas conhecidas.
                </p>
              </div>
              <button
                onClick={() => onSelectModule('capacity', { focusSimulator: true })}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-violet-700"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Abrir Simulador
              </button>
            </div>

            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[620px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    <th className="px-4 py-2.5">Caso testado</th>
                    <th className="px-4 py-2.5">Modelo</th>
                    <th className="px-4 py-2.5">Referência</th>
                    <th className="px-4 py-2.5">Critério</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {BENCHMARK_ROWS.map((row) => (
                    <tr key={row.scenario} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2.5 font-medium text-slate-800">{row.scenario}</td>
                      <td className="px-4 py-2.5">
                        <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-700">
                          {row.model}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-slate-600 tabular-nums">{row.expected}</td>
                      <td className="px-4 py-2.5">
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {row.check}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs leading-relaxed text-emerald-950">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
              <div>
                <strong className="font-semibold">Erro real capturado nos testes:</strong> a
                primeira versão da integral de SLA do Erlang A usava 40 passos fixos na regra de
                Simpson. No teste de limite com janela longa (2000s, onde o SLA precisa convergir
                para 1 menos o abandono), o resultado desviou 1,3 ponto percentual. Trocar para
                Simpson adaptativo corrigiu o problema sem pesar no navegador.
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
