export type ModuleId =
  | 'about'
  | 'projects'
  | 'architecture'
  | 'capacity'
  | 'etl-console'
  | 'logistics'
  | 'finance'
  | 'commercial'
  | 'hr';

export const PROJECT_CHILD_MODULES: ModuleId[] = [
  'capacity',
  'etl-console',
  'logistics',
  'finance',
  'commercial',
  'hr',
];

export interface ModuleMeta {
  id: ModuleId;
  title: string;
  subtitle: string;
}

export const MODULE_META: Record<ModuleId, ModuleMeta> = {
  about: {
    id: 'about',
    title: 'Sobre mim',
    subtitle: 'Adriano Marenoski · Planejamento de Operações & Dados',
  },
  projects: {
    id: 'projects',
    title: 'Projetos',
    subtitle: 'HUB de soluções interativas e projetos reais',
  },
  architecture: {
    id: 'architecture',
    title: 'Arquitetura de Produção',
    subtitle: 'Bastidores técnicos, fórmulas de fila e validação',
  },
  capacity: {
    id: 'capacity',
    title: 'Planejamento de Capacidade + IA',
    subtitle: 'Projetos · Decomposição de desvios e simulação de cenários',
  },
  'etl-console': {
    id: 'etl-console',
    title: 'Central de Rotinas e Bases (ETL)',
    subtitle: 'Projetos · Automação de cargas diárias em uso real (telas tratadas)',
  },
  logistics: {
    id: 'logistics',
    title: 'Logística & Entregas',
    subtitle: 'Projetos · Demo interativa (NorteSul Operações)',
  },
  finance: {
    id: 'finance',
    title: 'Financeiro & Custos',
    subtitle: 'Projetos · Demo interativa (NorteSul Operações)',
  },
  commercial: {
    id: 'commercial',
    title: 'Comercial & Metas',
    subtitle: 'Projetos · Demo interativa (NorteSul Operações)',
  },
  hr: {
    id: 'hr',
    title: 'Pessoas & RH',
    subtitle: 'Projetos · Demo interativa (NorteSul Operações)',
  },
};
