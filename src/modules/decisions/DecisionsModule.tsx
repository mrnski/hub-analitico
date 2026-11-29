import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Calculator,
  CheckCircle2,
  FlaskConical,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { ModuleId } from '../../types/navigation';

interface DecisionsModuleProps {
  onSelectModule: (id: ModuleId, options?: { focusSimulator?: boolean }) => void;
}

const BENCHMARK_ROWS = [
  {
    scenario: 'Analítico exato (A = 1, N = 2, TMA = 180s, 20s)',
    model: 'Erlang C',
    expected: 'Pw = 33,33% • SL = 70,17% • ASA = 60,0s',
    check: 'Bate até 10 casas decimais',
  },
  {
    scenario: '100 chamadas / 30 min, TMA = 180s (A = 10), meta 80/20',
    model: 'Erlang C',
    expected: 'N=13 → 79,56% • N=14 → 88,84% (mínimo: 14)',
    check: 'Validado contra fórmula direta',
  },
  {
    scenario: '150 chamadas / 30 min, TMA = 300s (A = 25), meta 80/20',
    model: 'Erlang C',
    expected: 'N=29 → 73,88% • N=30 → 82,09% (mínimo: 30)',
    check: 'Validado contra fórmula direta',
  },
  {
    scenario: 'Operação grande (A = 450, N = 475 — onde 475! estoura float64)',
    model: 'Erlang C',
    expected: 'Sem NaN / Infinity; SL finito e estável',
    check: 'Recorrência Erlang B em O(N)',
  },
  {
    scenario: 'Convergência limite (A = 10, N = 14, paciência = 1.000.000s)',
    model: 'Erlang A → C',
    expected: 'Abandono < 0,1%; Pw, SL e ASA convergem para Erlang C',
    check: 'Erro < 0,001',
  },
  {
    scenario: 'Sobrecarga severa (A = 20, N = 15, paciência = 90s)',
    model: 'Erlang A',
    expected: 'Abandono > 25% e ρ·N = A·(1 - Pab)',
    check: 'Conservação de fluxo (8 casas)',
  },
];

export function DecisionsModule({ onSelectModule }: DecisionsModuleProps) {
  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
              <Scale className="h-3.5 w-3.5 text-emerald-400" />
              Decisões de Engenharia &amp; Modelagem WFM
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
              Premissas do modelo, limites conhecidos e validação do código assistido por agentes
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Quando qualquer pessoa consegue gerar um dashboard com IA, o diferencial deixa de ser
              o visual e passa a ser o julgamento técnico: quais fórmulas sustentam os números, onde
              elas deixam de valer e como cada entrega dos agentes foi conferida antes de ir ao ar.
            </p>
          </div>
          <button
            onClick={() => onSelectModule('capacity', { focusSimulator: true })}
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-violet-700"
          >
            Testar no Simulador Erlang + IA
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Bloco 1: Premissas do Modelo */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Calculator className="h-5 w-5 text-blue-700" />
          <h3 className="text-lg font-bold text-slate-900">1. Premissas do modelo</h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h4 className="text-sm font-bold text-slate-900">
              Erlang A como padrão, Erlang C como referência
            </h4>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              O <strong>Erlang C (M/M/N)</strong> assume paciência infinita: ninguém desliga na fila.
              Em cenários de pico ou subdimensionamento (<em>A &ge; N</em>), ele quebra (ASA infinito,
              SLA zero) e tende a superestimar o headcount necessário.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Por isso o simulador usa <strong>Erlang A (M/M/N+M)</strong> por padrão, modelando
              paciência exponencial média na fila (configurável em segundos), abandono real e
              ocupação efetiva — mantendo a chave para alternar para Erlang C e comparar os dois
              modelos lado a lado.
            </p>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h4 className="text-sm font-bold text-slate-900">
              Dimensionamento por intervalo (24 × 30 min)
            </h4>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Calcular WFM sobre a média do dia mascara os gargalos de pico. O motor decompõe o
              volume diário do filtro selecionado em <strong>24 intervalos de 30 minutos</strong>{' '}
              (08:00–19:30) seguindo uma curva intradia bimodal (picos às 10:30 e 14:30, vale no
              almoço).
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Em cada intervalo, o algoritmo busca o menor número inteiro de agentes simultâneos que
              atinge a meta de SLA respeitando o teto de <strong>85% de ocupação</strong>, e converte
              posições simultâneas em HC presente/escalado pelas horas líquidas produtivas da
              operação e taxa de absenteísmo.
            </p>
          </article>

          <article className="rounded-2xl border border-indigo-200/80 bg-indigo-50/30 p-5 shadow-xs">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-indigo-600" />
              <h4 className="text-sm font-bold text-slate-900">
                Contenção por IA e elevação de TMA nos escalados
              </h4>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Automatizar 40% dos contatos <strong>não</strong> reduz o headcount humano em 40%. Bots
              absorvem primeiro dúvidas simples e transacionais (TMA menor); o que escala para a
              fila humana concentra os casos complexos, exceções e atritos.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Como referência inicial, o simulador assume que contatos retidos pela IA têm TMA médio
              igual a 55% da média geral, o que eleva o TMA dos escalados segundo{' '}
              <code className="rounded bg-white px-1.5 py-0.5 text-[11px] font-semibold text-indigo-900">
                TMA_esc = TMA_base × (1 - 0,55c) / (1 - c)
              </code>{' '}
              (ex.: 40% de contenção → +30% no TMA humano). O slider permite sobrescrever esse valor
              para testar cenários otimistas ou conservadores.
            </p>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h4 className="text-sm font-bold text-slate-900">
              Estabilidade numérica para operações grandes
            </h4>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Implementações ingênuas de Erlang usam fatorial direto (<em>N!</em>), que estoura{' '}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">Infinity</code> em
              JavaScript acima de 170 agentes — inviável ao consolidar múltiplos sites.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              O motor em <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">src/utils/erlang.ts</code>{' '}
              usa a recorrência exata de Erlang B para evitar fatoriais, normaliza a cauda da fila
              de Erlang A em <strong>log-space</strong> e calcula o SLA de Erlang A por{' '}
              <strong>Simpson adaptativo</strong>, funcionando com precisão mesmo com 500+ agentes.
            </p>
          </article>
        </div>
      </section>

      {/* Bloco 2: Limites Conhecidos */}
      <section className="rounded-2xl border border-amber-200/90 bg-amber-50/40 p-5 shadow-xs">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-700" />
          <h3 className="text-lg font-bold text-slate-900">
            2. Limites conhecidos (quando o modelo não basta sozinho)
          </h3>
        </div>
        <p className="mt-1.5 text-xs text-slate-600">
          Todo modelo analítico simplifica a realidade. Estes são os contornos explícitos desta
          implementação:
        </p>

        <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          <li className="rounded-xl border border-amber-200/70 bg-white p-3.5 text-xs leading-relaxed text-slate-700">
            <strong className="text-slate-900">Chegadas Poisson e tempos exponenciais:</strong> picos
            sincronizados (queda de aplicativo, disparo de campanha em massa) geram rajadas com
            variância maior que Poisson e exigem margem adicional de segurança.
          </li>
          <li className="rounded-xl border border-amber-200/70 bg-white p-3.5 text-xs leading-relaxed text-slate-700">
            <strong className="text-slate-900">Intervalos independentes (sem carry-over):</strong>{' '}
            cada bloco de 30 min assume estado estacionário próprio. Se uma fila explode às 10:30 e
            carrega backlog para as 11:00, o ideal é simulação por eventos discretos (DES).
          </li>
          <li className="rounded-xl border border-amber-200/70 bg-white p-3.5 text-xs leading-relaxed text-slate-700">
            <strong className="text-slate-900">Canais assíncronos e concorrência multi-chat:</strong>{' '}
            filas como <em>Backoffice Crítico</em> (SLA em horas) ou chat com múltiplos atendimentos
            simultâneos não seguem estritamente M/M/N+M; em produção, separamos backlog assíncrono e
            fator de concorrência por canal.
          </li>
          <li className="rounded-xl border border-amber-200/70 bg-white p-3.5 text-xs leading-relaxed text-slate-700">
            <strong className="text-slate-900">Shrinkage agregado e dados sintéticos:</strong> o
            modelo considera absenteísmo e horas líquidas produtivas sem abrir pausas NR-17, férias e
            treinamentos em camadas separadas. Todos os dados da <em>NorteSul Operações</em> são
            100% sintéticos.
          </li>
        </ul>
      </section>

      {/* Bloco 3: Validação do que os agentes produziram */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-5 w-5 text-emerald-700" />
          <h3 className="text-lg font-bold text-slate-900">
            3. Como validei o que os agentes produziram
          </h3>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
          O código foi construído em ciclo curto com agentes de IA, mas nenhuma fórmula foi aceita
          por aparência. A validação seguiu três camadas automatizadas em{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px]">vitest</code> e revisão
          manual de domínio:
        </p>

        {/* Tabela de benchmarks */}
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                <th className="px-4 py-2.5">Caso de Referência</th>
                <th className="px-4 py-2.5">Modelo</th>
                <th className="px-4 py-2.5">Resultado Esperado</th>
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

        {/* Achado real pego pelos testes */}
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
          <div className="text-xs leading-relaxed text-emerald-950">
            <strong className="font-semibold">Bug real capturado na validação:</strong> a primeira
            implementação da integral de SLA do Erlang A usava 40 passos fixos na regra de Simpson.
            Ao rodar o teste de limite assintótico (<em>targetAnswerSec = 2000s</em>, onde{' '}
            <em>SL(t)</em> deve convergir para <em>1 - abandono</em>), o teste acusou um erro de{' '}
            <strong>1,3 p.p.</strong> porque o passo fixo subamostrava o decaimento rápido perto de{' '}
            <em>t = 0</em>. A correção com <strong>Simpson adaptativo</strong> eliminou o desvio sem
            impactar a performance no navegador.
          </div>
        </div>
      </section>
    </div>
  );
}
