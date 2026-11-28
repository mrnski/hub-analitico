import { Database, Cpu, Globe, ShieldCheck, X, ArrowRight } from 'lucide-react';

interface ArchitectureModalProps {
  open: boolean;
  onClose: () => void;
}

export function ArchitectureModal({ open, onClose }: ArchitectureModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
              Em produção
            </span>
            <h2 className="mt-2 text-xl font-bold text-slate-900">
              Como funciona sem custo extra com ferramentas externas
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Fechar modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          No ambiente corporativo, esta mesma interface se adapta à infraestrutura que a empresa já
          paga, sem ficar presa a um único banco ou fornecedor. Eu defino as regras de negócio, a
          modelagem e a arquitetura, e conduzo agentes de IA com método para construir e validar
          cada tela em ciclos curtos. Em estruturas enxutas, o foco é entregar sem custo extra com
          ferramentas externas; onde há uma stack mais robusta disponível, dá para ir ainda além.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
              <Database className="h-4 w-4" />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-slate-900">1. Fontes e banco de dados</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Integração com o banco já usado pela empresa (SQL Server, PostgreSQL, BigQuery,
              Snowflake ou APIs) para consolidar escalas, apontamentos e metas.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-700 text-white">
              <Cpu className="h-4 w-4" />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-slate-900">2. ETL próprio</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Rotinas automatizadas com rastreabilidade, validações de integridade e publicação
              segura para a camada de consumo (SharePoint, Workspace ou nuvem).
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <Globe className="h-4 w-4" />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-slate-900">3. Web Apps sob medida</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Apps leves no navegador (web apps internos, Apps Script ou front-end em nuvem) com
              filtros cruzados, simuladores &ldquo;E se?&rdquo; e exportação em 1 clique.
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
          <div className="text-xs leading-relaxed text-emerald-900">
            <strong className="font-semibold">Sobre esta demonstração pública:</strong> todos os
            dados, unidades e operações exibidos neste <em>Hub Analítico</em> (empresa fictícia{' '}
            <em>NorteSul Operações</em>) são 100% sintéticos e gerados localmente no navegador, sem
            qualquer vínculo com dados reais de clientes ou empresas.
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
          <a
            href="https://www.linkedin.com/in/adriano-marenoski"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800"
          >
            Ver perfil completo no LinkedIn
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
          <button
            onClick={onClose}
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
          >
            Voltar
          </button>
        </div>
      </div>
    </div>
  );
}
