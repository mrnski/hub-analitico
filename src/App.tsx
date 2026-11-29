import { Suspense, lazy, useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { HubShell } from './components/layout/HubShell';
import { AboutModule } from './modules/about/AboutModule';
import { ArchitectureTab } from './modules/architecture/ArchitectureModule';
import { ModuleId } from './types/navigation';

const ProjectsModule = lazy(() =>
  import('./modules/projects/ProjectsModule').then((m) => ({ default: m.ProjectsModule })),
);
const EtlConsoleModule = lazy(() =>
  import('./modules/projects/EtlConsoleModule').then((m) => ({ default: m.EtlConsoleModule })),
);
const ArchitectureModule = lazy(() =>
  import('./modules/architecture/ArchitectureModule').then((m) => ({
    default: m.ArchitectureModule,
  })),
);
const CapacityModule = lazy(() =>
  import('./modules/capacity/CapacityModule').then((m) => ({ default: m.CapacityModule })),
);
const LogisticsModule = lazy(() =>
  import('./modules/logistics/LogisticsModule').then((m) => ({ default: m.LogisticsModule })),
);
const FinanceModule = lazy(() =>
  import('./modules/finance/FinanceModule').then((m) => ({ default: m.FinanceModule })),
);
const CommercialModule = lazy(() =>
  import('./modules/commercial/CommercialModule').then((m) => ({ default: m.CommercialModule })),
);
const HrModule = lazy(() =>
  import('./modules/hr/HrModule').then((m) => ({ default: m.HrModule })),
);

const VALID_MODULES: ModuleId[] = [
  'about',
  'projects',
  'architecture',
  'capacity',
  'etl-console',
  'logistics',
  'finance',
  'commercial',
  'hr',
];

function readHashModule(): { moduleId: ModuleId; archTab: ArchitectureTab } {
  const raw = window.location.hash.replace(/^#\/?/, '');
  if (raw === 'decisions') {
    return { moduleId: 'architecture', archTab: 'validation' };
  }
  if (raw === 'home' || raw === '') {
    return { moduleId: 'about', archTab: 'production' };
  }
  const mod = raw as ModuleId;
  return {
    moduleId: VALID_MODULES.includes(mod) ? mod : 'about',
    archTab: 'production',
  };
}

function ModuleLoadingFallback() {
  return (
    <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center gap-2.5 text-sm font-medium text-slate-500">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-blue-700" />
        Carregando...
      </div>
    </div>
  );
}

export function App() {
  const initial = readHashModule();
  const [activeModule, setActiveModule] = useState<ModuleId>(initial.moduleId);
  const [capacityFocusSimulator, setCapacityFocusSimulator] = useState(false);
  const [architectureTab, setArchitectureTab] = useState<ArchitectureTab>(initial.archTab);

  useEffect(() => {
    const onHashChange = () => {
      const next = readHashModule();
      setActiveModule(next.moduleId);
      setArchitectureTab(next.archTab);
      setCapacityFocusSimulator(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleSelectModule = (
    id: ModuleId,
    options?: { focusSimulator?: boolean; architectureTab?: ArchitectureTab },
  ) => {
    setCapacityFocusSimulator(id === 'capacity' && Boolean(options?.focusSimulator));
    setArchitectureTab(options?.architectureTab ?? 'production');
    setActiveModule(id);
    window.location.hash = id === 'about' ? '' : `#/${id}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showBackToProjects =
    activeModule === 'capacity' ||
    activeModule === 'logistics' ||
    activeModule === 'finance' ||
    activeModule === 'commercial' ||
    activeModule === 'hr';

  return (
    <HubShell activeModule={activeModule} onSelectModule={handleSelectModule}>
      {activeModule === 'about' && <AboutModule onSelectModule={handleSelectModule} />}

      {activeModule !== 'about' && (
        <Suspense fallback={<ModuleLoadingFallback />}>
          {showBackToProjects && (
            <div className="mb-4">
              <button
                onClick={() => handleSelectModule('projects')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Voltar para Projetos
              </button>
            </div>
          )}

          {activeModule === 'projects' && <ProjectsModule onSelectModule={handleSelectModule} />}
          {activeModule === 'etl-console' && (
            <EtlConsoleModule onSelectModule={handleSelectModule} />
          )}
          {activeModule === 'architecture' && (
            <ArchitectureModule
              initialTab={architectureTab}
              onSelectModule={handleSelectModule}
            />
          )}
          {activeModule === 'capacity' && (
            <CapacityModule
              initialView={capacityFocusSimulator ? 'simulator' : 'all'}
              onOpenDecisions={() =>
                handleSelectModule('architecture', { architectureTab: 'validation' })
              }
            />
          )}
          {activeModule === 'logistics' && <LogisticsModule />}
          {activeModule === 'finance' && <FinanceModule />}
          {activeModule === 'commercial' && <CommercialModule />}
          {activeModule === 'hr' && <HrModule />}
        </Suspense>
      )}
    </HubShell>
  );
}

export default App;
