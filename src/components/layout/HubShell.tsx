import React, { useState } from 'react';
import {
  ExternalLink,
  FolderKanban,
  Layers,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  User,
  X,
} from 'lucide-react';
import { MODULE_META, ModuleId, PROJECT_CHILD_MODULES } from '../../types/navigation';

interface HubShellProps {
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  children: React.ReactNode;
}

const PRIMARY_NAV: {
  id: 'about' | 'projects' | 'architecture';
  label: string;
  hint: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'about',
    label: 'Sobre mim',
    hint: 'Quem sou e como trabalho',
    icon: <User className="h-4 w-4" />,
  },
  {
    id: 'projects',
    label: 'Projetos',
    hint: 'Automações, soluções e painéis',
    icon: <FolderKanban className="h-4 w-4" />,
  },
  {
    id: 'architecture',
    label: 'Arquitetura de Produção',
    hint: 'Bastidores, fórmulas e testes',
    icon: <Layers className="h-4 w-4" />,
  },
];

export function HubShell({ activeModule, onSelectModule, children }: HubShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentMeta = MODULE_META[activeModule];
  const isProjectView = activeModule === 'projects' || PROJECT_CHILD_MODULES.includes(activeModule);

  const handleNavigate = (id: ModuleId) => {
    onSelectModule(id);
    setMobileOpen(false);
  };

  const renderNavContent = (isCompact: boolean) => (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
        <button
          onClick={() => handleNavigate('about')}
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

      {/* Navigation links (3 pilares) */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5">
        {!isCompact && (
          <div className="mb-2 px-2.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Navegação
          </div>
        )}

        {PRIMARY_NAV.map((item) => {
          const active =
            item.id === 'projects' ? isProjectView : activeModule === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNavigate(item.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                active
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
              title={item.label}
            >
              <span className="shrink-0">{item.icon}</span>
              {!isCompact && (
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{item.label}</span>
                  <span
                    className={`block truncate text-[11px] ${
                      active ? 'text-slate-300' : 'text-slate-400'
                    }`}
                  >
                    {item.hint}
                  </span>
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-200 p-3">
        {!isCompact ? (
          <a
            href="https://www.linkedin.com/in/adriano-marenoski"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-xl px-2.5 py-2 text-xs text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <div>
              <div className="font-semibold text-slate-800">Adriano Marenoski</div>
              <div className="text-[11px] text-slate-400">LinkedIn · Contato</div>
            </div>
            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
          </a>
        ) : (
          <a
            href="https://www.linkedin.com/in/adriano-marenoski"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            title="LinkedIn"
          >
            <ExternalLink className="h-4 w-4" />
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
          collapsed ? 'w-[72px]' : 'w-[264px]'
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
          <div className="flex min-w-0 items-center gap-3">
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
              <span className="hidden sm:inline">Demo Aberta ·</span> Dados Sintéticos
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
    </div>
  );
}
