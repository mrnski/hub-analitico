import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  DollarSign,
  ExternalLink,
  Home,
  Layers,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Scale,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { MODULES, ModuleId } from '../../types/navigation';
import { ArchitectureModal } from './ArchitectureModal';

interface HubShellProps {
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  children: React.ReactNode;
}

const MODULE_ICONS: Record<ModuleId, React.ReactNode> = {
  home: <Home className="h-4 w-4" />,
  capacity: <Activity className="h-4 w-4" />,
  decisions: <Scale className="h-4 w-4" />,
  logistics: <Truck className="h-4 w-4" />,
  finance: <DollarSign className="h-4 w-4" />,
  commercial: <BarChart3 className="h-4 w-4" />,
  hr: <Users className="h-4 w-4" />,
};

export function HubShell({ activeModule, onSelectModule, children }: HubShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [archModalOpen, setArchModalOpen] = useState(false);

  const currentMeta =
    activeModule === 'home'
      ? { title: 'Visão Geral do HUB', subtitle: 'NorteSul Operações • Ambiente Analítico Web' }
      : {
          title: MODULES.find((m) => m.id === activeModule)?.title ?? 'Módulo',
          subtitle: 'NorteSul Operações • Multi-site Brasil',
        };

  const handleNavigate = (id: ModuleId) => {
    onSelectModule(id);
    setMobileOpen(false);
  };

  const renderNavContent = (isCompact: boolean) => (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
        <button
          onClick={() => handleNavigate('home')}
          className="flex items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white shadow-xs">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
              <path
                d="M4 17L9 7L13.5 14L17 9.5L20 17"
                stroke="#60A5FA"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="19.5" cy="6.5" r="2" fill="#34D399" />
            </svg>
          </div>
          {!isCompact && (
            <div className="leading-tight">
              <div className="text-sm font-bold tracking-tight text-slate-900">
                Hub <span className="text-blue-700">Analítico</span>
              </div>
              <div className="text-[11px] font-medium text-slate-500">Adriano Marenoski</div>
            </div>
          )}
        </button>

        <button
          onClick={() => setCollapsed((v) => !v)}
          className="hidden rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:inline-flex"
          title={collapsed ? 'Expandir menu' : 'Recolher menu'}
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        <div>
          <button
            onClick={() => handleNavigate('home')}
            className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
              activeModule === 'home'
                ? 'bg-blue-50 text-blue-700'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
            title="Visão Geral"
          >
            {MODULE_ICONS.home}
            {!isCompact && <span>Visão Geral (HUB)</span>}
          </button>
        </div>

        <div>
          {!isCompact && (
            <div className="mb-1.5 px-2.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Módulo Principal
            </div>
          )}
          <div className="space-y-1">
            {MODULES.filter((m) => m.category === 'core').map((mod) => {
              const active = activeModule === mod.id;
              return (
                <button
                  key={mod.id}
                  onClick={() => handleNavigate(mod.id)}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-blue-700 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                  title={mod.title}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    {MODULE_ICONS[mod.id]}
                    {!isCompact && <span className="truncate">{mod.shortTitle}</span>}
                  </span>
                  {!isCompact && mod.badge && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                        active ? 'bg-white/20 text-white' : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {mod.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          {!isCompact && (
            <div className="mb-1.5 px-2.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Outras áreas (demos)
            </div>
          )}
          <div className="space-y-1">
            {MODULES.filter((m) => m.category === 'showcase').map((mod) => {
              const active = activeModule === mod.id;
              return (
                <button
                  key={mod.id}
                  onClick={() => handleNavigate(mod.id)}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                  title={mod.title}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    {MODULE_ICONS[mod.id]}
                    {!isCompact && <span className="truncate">{mod.shortTitle}</span>}
                  </span>
                  {!isCompact && mod.badge && (
                    <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                      {mod.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-200 p-3 space-y-2">
        <button
          onClick={() => setArchModalOpen(true)}
          className="flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
          title="Como funciona na produção"
        >
          <Layers className="h-4 w-4 shrink-0 text-blue-700" />
          {!isCompact && <span className="truncate">Arquitetura de Produção</span>}
        </button>

        {!isCompact && (
          <a
            href="https://www.linkedin.com/in/adriano-marenoski"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <div>
              <div className="font-semibold text-slate-700">Adriano Marenoski</div>
              <div className="text-[11px] text-slate-400">LinkedIn • Portfólio</div>
            </div>
            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
          </a>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-slate-200 bg-white transition-all duration-200 lg:block ${
          collapsed ? 'w-[72px]' : 'w-[272px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderNavContent(collapsed)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="relative h-full w-72 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-3 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              aria-label="Fechar menu"
            >
              <X className="h-5 w-5" />
            </button>
            {renderNavContent(false)}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Abrir menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold text-slate-900 sm:text-lg">
                {currentMeta.title}
              </h1>
              <p className="hidden truncate text-xs text-slate-500 sm:block">
                {currentMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-800">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              <span className="hidden sm:inline">Demo Aberta •</span> Dados Sintéticos
            </span>
            <a
              href="https://www.linkedin.com/in/adriano-marenoski"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
            >
              <span>LinkedIn</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">{children}</main>
      </div>

      <ArchitectureModal open={archModalOpen} onClose={() => setArchModalOpen(false)} />
    </div>
  );
}
