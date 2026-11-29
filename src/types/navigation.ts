export type ModuleId =
  | 'home'
  | 'capacity'
  | 'decisions'
  | 'logistics'
  | 'finance'
  | 'commercial'
  | 'hr';

export interface ModuleMeta {
  id: ModuleId;
  title: string;
  shortTitle: string;
  category: 'core' | 'showcase';
  description: string;
  badge?: string;
  ready: boolean;
}

export const MODULES: ModuleMeta[] = [
  {
    id: 'capacity',
    title: 'Operações & Capacity',
    shortTitle: 'Operações & Capacity',
    category: 'core',
    description:
      'Planejado vs. Realizado multi-site, motor Erlang A/C por intervalo, simulador híbrido IA + Humano e exportação CSV.',
    ready: true,
  },
  {
    id: 'decisions',
    title: 'Decisões & Premissas',
    shortTitle: 'Decisões & Premissas',
    category: 'core',
    description:
      'Premissas matemáticas (Erlang A/C e contenção por IA), limites conhecidos do modelo e validação do código assistido por agentes.',
    badge: 'Novo',
    ready: true,
  },
  {
    id: 'logistics',
    title: 'Logística & Entregas',
    shortTitle: 'Logística',
    category: 'showcase',
    description: 'OTIF, ocupação por CD/rota, lead time médio e desvios de prazo.',
    ready: true,
  },
  {
    id: 'finance',
    title: 'Financeiro & Custos',
    shortTitle: 'Financeiro',
    category: 'showcase',
    description: 'Orçado vs. Realizado por centro de custo, desvios e projeção de fechamento.',
    ready: true,
  },
  {
    id: 'commercial',
    title: 'Comercial & Metas',
    shortTitle: 'Comercial',
    category: 'showcase',
    description: 'Metas por regional/unidade, conversão, ticket médio e simulação de atingimento.',
    ready: true,
  },
  {
    id: 'hr',
    title: 'Pessoas & RH',
    shortTitle: 'RH',
    category: 'showcase',
    description: 'Headcount ativo, absenteísmo, turnover e distribuição por turno/área.',
    ready: true,
  },
];
