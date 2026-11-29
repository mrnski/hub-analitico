import { Suspense, lazy, useEffect, useState } from 'react';
import { HubShell } from './components/layout/HubShell';
import { HomeModule } from './modules/home/HomeModule';
import { ModuleId } from './types/navigation';

const CapacityModule = lazy(() =>
  import('./modules/capacity/CapacityModule').then((m) => ({ default: m.CapacityModule })),
);
const DecisionsModule = lazy(() =>
  import('./modules/decisions/DecisionsModule').then((m) => ({ default: m.DecisionsModule })),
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
  'home',
  'capacity',
  'decisions',
  'logistics',
  'finance',
  'commercial',
  'hr',
];

function readHashModule(): ModuleId {
  const hash = window.location.hash.replace(/^#\/?/, '') as ModuleId;
  return VALID_MODULES.includes(hash) ? hash : 'home';
}

function ModuleLoadingFallback() {
  return (
    <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center gap-2.5 text-sm font-medium text-slate-500">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-blue-700" />
        Carregando módulo...
      </div>
    </div>
  );
}

export function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>(() => readHashModule());
  const [capacityFocusSimulator, setCapacityFocusSimulator] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      setActiveModule(readHashModule());
      setCapacityFocusSimulator(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleSelectModule = (id: ModuleId, options?: { focusSimulator?: boolean }) => {
    setCapacityFocusSimulator(id === 'capacity' && Boolean(options?.focusSimulator));
    setActiveModule(id);
    window.location.hash = id === 'home' ? '' : `#/${id}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <HubShell activeModule={activeModule} onSelectModule={handleSelectModule}>
      {activeModule === 'home' && <HomeModule onSelectModule={handleSelectModule} />}
      {activeModule !== 'home' && (
        <Suspense fallback={<ModuleLoadingFallback />}>
          {activeModule === 'capacity' && (
            <CapacityModule
              initialView={capacityFocusSimulator ? 'simulator' : 'all'}
              onOpenDecisions={() => handleSelectModule('decisions')}
            />
          )}
          {activeModule === 'decisions' && <DecisionsModule onSelectModule={handleSelectModule} />}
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
