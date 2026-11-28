export type ModuleId =
  | 'home'
  | 'capacity'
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
      'Planejado vs. Realizado multi-site com filtros cruzados, drill-down de desvios, simulador "E se?" e exportação CSV.',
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
