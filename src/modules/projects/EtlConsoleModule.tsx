import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Layers,
  ShieldCheck,
  TerminalSquare,
} from 'lucide-react';
import { ModuleId } from '../../types/navigation';

interface EtlConsoleModuleProps {
  onSelectModule: (id: ModuleId) => void;
}

const BASE = import.meta.env.BASE_URL;

const SCREENSHOTS = [
  {
    id: 'inicio',
    title: 'Tela inicial e saúde das bases',
    caption:
      'Mostra o estado do motor e centraliza os atalhos do dia: rodar a rotina diária, executar uma carga específica, consultar o banco ou abrir o histórico.',
    src: `${BASE}etl-console/01_inicio.png`,
  },
  {
    id: 'executar',
    title: 'Execução de cargas, rotinas e reprocessamento',
    caption:
      'Separa cargas de fontes, rotinas compostas e reprocessamento de meses fechados. Quem opera escolhe a rotina, valida parâmetros e acompanha o andamento na fila.',
    src: `${BASE}etl-console/02_executar.png`,
  },
  {
    id: 'agendamentos',
    title: 'Agendamentos controlados em uma única máquina',
    caption:
      'A agenda roda apenas na máquina designada, com um disparo por horário e previsão das próximas 10 execuções. Evita que arquivos sincronizados disparem cargas duplicadas em outros PCs.',
    src: `${BASE}etl-console/04_agendamentos.png`,
  },
  {
    id: 'consultas',
    title: 'Consultas somente leitura sem abrir o SSMS',
    caption:
      'Permite rodar consultas prontas ou SQL ad-hoc com garantia de leitura apenas, filtrar o resultado na hora e exportar para Excel sem risco de alterar tabelas de produção.',
    src: `${BASE}etl-console/05_consultas.png`,
  },
  {
    id: 'rotinas',
    title: 'Editor visual de rotinas compostas',
    caption:
      'Monta fluxos encadeados combinando cargas, scripts SQL e procedures, com separação entre rascunho e versão publicada para não quebrar a rotina diária.',
    src: `${BASE}etl-console/08_rotinas.png`,
  },
];

export function EtlConsoleModule({ onSelectModule }: EtlConsoleModuleProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = SCREENSHOTS[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? SCREENSHOTS.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === SCREENSHOTS.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="space-y-6">
      {/* Voltar para Projetos */}
      <div>
        <button
          onClick={() => onSelectModule('projects')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar para Projetos
        </button>
      </div>

      {/* História do projeto em linguagem humana */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
            <TerminalSquare className="h-5 w-5" />
          </div>
          <div className="max-w-3xl">
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Console de Operação ETL
            </h2>
            <p className="mt-1 text-xs font-medium text-slate-500">
              Projeto autoral em operação real · Python, SQL Server e interface desktop
            </p>
          </div>
        </div>

        <div className="mt-5 max-w-3xl space-y-3.5 text-sm leading-relaxed text-slate-600">
          <p>
            Antes desse aplicativo existir, atualizar as bases diárias de WFM significava abrir
            vários scripts em sequência, conferir manualmente se um passo tinha terminado sem erro e
            torcer para ninguém rodar duas cargas ao mesmo tempo. Se precisava refazer um mês
            fechado, o risco de sobrescrever o que estava certo era grande.
          </p>
          <p>
            Eu desenhei o Console de Operação ETL para tirar esse peso do dia a dia. Ele reúne em
            uma única janela todas as cargas de fontes, as rotinas compostas do dia e o
            reprocessamento de meses anteriores. Cada execução gera histórico, log e status claro, e
            qualquer pessoa autorizada do time consegue consultar dados do banco em modo somente
            leitura e baixar para Excel sem precisar instalar ferramentas pesadas.
          </p>
          <p>
            A segurança foi parte do desenho desde o começo. O motor só existe enquanto o aplicativo
            está aberto, sem processos escondidos rodando em segundo plano. A agenda funciona em uma
            única máquina designada e dispara uma vez por horário, sem ficar tentando login de novo
            sozinha caso alguma credencial expire.
          </p>
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-xs leading-relaxed text-emerald-950">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
          <span>
            As telas abaixo são prints reais do aplicativo, com nomes de rotinas, caminhos internos
            e identificadores de máquina censurados ou substituídos para preservar o sigilo
            corporativo.
          </span>
        </div>
      </section>

      {/* Galeria interativa de prints */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div>
            <div className="text-xs font-semibold text-blue-700 tabular-nums">
              Tela {activeIndex + 1} de {SCREENSHOTS.length}
            </div>
            <h3 className="text-base font-bold text-slate-900">{current.title}</h3>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handlePrev}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              aria-label="Tela anterior"
            >
              <ChevronLeft className="h-4 w-4" />
              Anterior
            </button>
            <button
              onClick={handleNext}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              aria-label="Próxima tela"
            >
              Próxima
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
          <img
            src={current.src}
            alt={current.title}
            className="h-auto w-full object-contain"
          />
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-600">{current.caption}</p>

        {/* Seletor de miniaturas */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {SCREENSHOTS.map((shot, idx) => (
            <button
              key={shot.id}
              onClick={() => setActiveIndex(idx)}
              className={`rounded-xl border p-2 text-left transition-all ${
                idx === activeIndex
                  ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-600/20'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="overflow-hidden rounded-md border border-slate-200 bg-slate-50">
                <img
                  src={shot.src}
                  alt={shot.title}
                  className="aspect-video w-full object-cover object-top"
                  loading="lazy"
                />
              </div>
              <div className="mt-1.5 truncate text-[11px] font-semibold text-slate-700">
                {idx + 1}. {shot.title}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Próximo passo na história */}
      <section className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <div className="text-sm font-semibold text-slate-900">
            Quer ver como esse motor se conecta com os painéis web?
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Na página de Arquitetura de Produção eu explico o desenho completo de ponta a ponta.
          </p>
        </div>
        <button
          onClick={() => onSelectModule('architecture')}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
        >
          <Layers className="h-3.5 w-3.5" />
          Ver Arquitetura de Produção
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </section>
    </div>
  );
}
