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
    subtitle: 'Adriano Marenoski · WFM, Capacity & Dados Operacionais',
  },
  projects: {
    id: 'projects',
    title: 'Projetos',
    subtitle: 'HUB de soluções interativas e projetos reais',
  },
  architecture: {
    id: 'architecture',
    title: 'Arquitetura de Produção',
    subtitle: 'Como roda na prática, premissas matemáticas e validação',
  },
  capacity: {
    id: 'capacity',
    title: 'Planejamento de Capacidade + IA',
    subtitle: 'Projetos · Simulador Erlang A/C por intervalo e painel multi-site',
  },
  'etl-console': {
    id: 'etl-console',
    title: 'Console de Operação ETL',
    subtitle: 'Projetos · Aplicativo desktop em produção (prints tratados)',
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
