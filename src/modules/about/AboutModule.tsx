import { ArrowRight, ExternalLink, FolderKanban, Layers } from 'lucide-react';
import { ModuleId } from '../../types/navigation';

interface AboutModuleProps {
  onSelectModule: (id: ModuleId) => void;
}

export function AboutModule({ onSelectModule }: AboutModuleProps) {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Abertura principal */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 p-7 text-white shadow-sm sm:p-10">
        <div
          className="pointer-events-none absolute -top-28 -right-24 h-72 w-72 rounded-full bg-blue-600/25 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-blue-200">
            Adriano Marenoski · WFM, Capacity &amp; Dados Operacionais
          </div>

          <h2 className="max-w-2xl text-2xl font-bold tracking-tight sm:text-3xl">
            Eu construo ferramentas para quem precisa tomar decisão de operação com base em número
            confiável.
          </h2>

          <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Comecei no atendimento ao cliente em 2022 e passei por operações, tempo real, ferramentas
            de WFM e planejamento corporativo. Ter vivido o chão da operação muda a forma como eu
            desenho dados e sistemas: antes de pensar em tela, eu olho para a fila, para o
            absenteísmo, para a escala e para o que trava o dia de quem analisa.
          </p>

          <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Hoje eu combino esse contexto de negócio com agentes de IA conduzidos com método. Eu
            defino o problema, escrevo as regras, reviso cada conta contra referências conhecidas e
            transformo rotinas manuais em aplicações leves que rodam na estrutura que a empresa já
            tem.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => onSelectModule('projects')}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-500"
            >
              <FolderKanban className="h-4 w-4" />
              Explorar Projetos
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              onClick={() => onSelectModule('architecture')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
            >
              <Layers className="h-4 w-4 text-emerald-400" />
              Ver Arquitetura de Produção
            </button>
          </div>
        </div>
      </section>

      {/* Trajetória e diferencial em 2 blocos enxutos */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">Como eu trabalho na prática</h3>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Grande parte dos problemas de WFM e dados operacionais trava no meio do caminho: a área
            sabe o que precisa medir, mas depende de planilhas frágeis ou espera meses por uma
            ferramenta pronta.
          </p>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Meu foco é encurtar essa distância. Eu estruturo a base, automatizo a carga com travas
            de segurança e entrego uma interface clara para simulação e acompanhamento, sem exigir
            licenças extras quando o orçamento é enxuto.
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">O que você vai encontrar aqui</h3>
          <ul className="mt-2.5 space-y-2.5 text-sm leading-relaxed text-slate-600">
            <li>
              Um simulador de capacidade com motor Erlang A e C por intervalo e cenário de
              atendimento híbrido com IA e humanos.
            </li>
            <li>
              O console desktop de ETL que eu idealizei e coloco para rodar no dia a dia, mostrado
              aqui com prints tratados e sem dados internos.
            </li>
            <li>
              A arquitetura por trás dessas entregas, incluindo os limites do modelo e como eu
              valido o que os agentes de código produzem.
            </li>
          </ul>
        </article>
      </section>

      {/* Rodapé leve com trajeto natural da história */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <div className="text-sm font-semibold text-slate-900">
            Quer ir direto para o que está funcionando?
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            A página de Projetos reúne o simulador interativo, o console de ETL e demos de outras
            áreas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="https://www.linkedin.com/in/adriano-marenoski"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            LinkedIn
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <button
            onClick={() => onSelectModule('projects')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
          >
            Ir para Projetos
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>
    </div>
  );
}
