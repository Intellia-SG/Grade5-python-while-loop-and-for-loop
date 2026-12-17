import React, { useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Code2,
  ListOrdered,
  Menu,
  RefreshCw,
  X,
} from 'lucide-react';

export const PYTHON_MODULES = [
  {
    id: 'while-loop',
    path: '/while-loop',
    label: 'WHILE LOOP',
    subtitle: 'Condition Loops',
    icon: RefreshCw,
  },
  {
    id: 'for-loop',
    path: '/for-loop',
    label: 'FOR LOOP',
    subtitle: 'Fixed-Count Loops',
    icon: ListOrdered,
  },
];

export function ModuleSidebar({
  activeModule,
  onSelectModule,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onOpenMobile,
  onCloseMobile,
}) {
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onCloseMobile?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const handleModuleClick = (moduleId) => {
    onSelectModule?.(moduleId);
    onCloseMobile?.();
  };

  const renderBrandHeader = (isCompact, isDrawer = false) => (
    <div
      className={`flex ${
        isCompact
          ? 'flex-col items-center justify-center gap-2.5 px-2 py-3'
          : 'flex-row items-center justify-between gap-2 px-3 py-3.5'
      } border-b border-white/10`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 via-purple-600 to-indigo-700 border border-amber-300/60 shadow-[0_0_16px_rgba(139,92,246,0.45)] flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <Code2 className="w-5 h-5 text-amber-300" />
        </div>
        {!isCompact && (
          <div className="min-w-0 leading-tight">
            <div className="font-display text-base text-white tracking-wide truncate">
              Intellia
            </div>
            <div className="text-[11px] font-extrabold text-cyan-200/90 truncate">
              Python Learning · G5
            </div>
          </div>
        )}
      </div>

      {isDrawer ? (
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close module menu"
          className="min-w-[36px] min-h-[36px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      ) : (
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={isCompact ? 'Expand module sidebar' : 'Collapse module sidebar'}
          title={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
          className={`${
            isCompact ? 'w-10 h-8 rounded-xl' : 'w-8 h-8 rounded-lg'
          } bg-white/8 hover:bg-purple-500/25 border border-white/15 text-purple-200 hover:text-amber-300 flex items-center justify-center cursor-pointer transition shrink-0`}
        >
          {isCompact ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      )}
    </div>
  );

  const renderModuleList = (isCompact) => (
    <div className="flex-1 flex flex-col px-2.5 py-4 gap-2 overflow-y-auto">
      <div
        className={`px-2 mb-1 text-[11px] font-black tracking-[0.14em] text-purple-300/80 uppercase ${
          isCompact ? 'sr-only' : ''
        }`}
      >
        PYTHON MODULES
      </div>

      <nav aria-label="Python Modules" className="flex flex-col gap-2">
        {PYTHON_MODULES.map((mod) => {
          const Icon = mod.icon;
          const isActive = activeModule === mod.id;

          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => handleModuleClick(mod.id)}
              aria-current={isActive ? 'page' : undefined}
              title={isCompact ? mod.label : undefined}
              className={`group relative w-full min-h-[52px] rounded-2xl border transition-all duration-200 cursor-pointer flex items-center ${
                isCompact ? 'justify-center px-2 py-2.5' : 'justify-start gap-3 px-3.5 py-3'
              } text-left ${
                isActive
                  ? 'bg-gradient-to-r from-[#3b1c8a] to-[#27125d] border-amber-400/90 text-white shadow-[0_0_20px_rgba(250,204,21,0.22)]'
                  : 'bg-white/[0.03] hover:bg-purple-500/18 border-white/10 hover:border-purple-300/40 text-slate-300 hover:text-white'
              }`}
            >
              {/* Left active gold bar */}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full bg-amber-400 shadow-[0_0_10px_rgba(250,204,21,0.9)]"
                />
              )}

              <span
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                  isActive
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'bg-[#1f1049] text-purple-200 group-hover:text-amber-300 group-hover:bg-[#2c1768]'
                }`}
              >
                <Icon className="w-4.5 h-4.5" />
              </span>

              {!isCompact && (
                <div className="min-w-0 flex-1">
                  <div
                    className={`font-display text-sm tracking-wide truncate ${
                      isActive ? 'text-amber-300' : 'text-slate-100 group-hover:text-white'
                    }`}
                  >
                    {mod.label}
                  </div>
                  <div className="text-[11px] font-bold text-slate-300/80 truncate">
                    {mod.subtitle}
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      {/* Mobile Top-Left Hamburger Button (< md) */}
      <button
        type="button"
        onClick={onOpenMobile}
        aria-label="Open Python modules menu"
        aria-expanded={mobileOpen ? 'true' : 'false'}
        className="md:hidden fixed top-2 left-2.5 z-50 w-10 h-10 rounded-xl bg-[#1d0f49]/95 hover:bg-[#2d176f] border border-purple-300/45 text-amber-300 shadow-lg backdrop-blur-md flex items-center justify-center cursor-pointer transition hover:scale-105"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Desktop & Tablet Sticky Sidebar (md+) */}
      <aside
        aria-label="Grade 5 Module Sidebar"
        className={`hidden md:flex flex-col shrink-0 sticky top-0 h-screen z-40 bg-[#120634]/95 border-r border-purple-400/25 backdrop-blur-xl shadow-[8px_0_32px_rgba(0,0,0,0.45)] transition-all duration-200 ${
          collapsed ? 'w-[78px]' : 'w-60 lg:w-64'
        }`}
      >
        {renderBrandHeader(collapsed, false)}
        {renderModuleList(collapsed)}
      </aside>

      {/* Mobile Slide-Out Drawer (< md) */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Python Modules Navigation"
        >
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/65 backdrop-blur-sm transition-opacity"
          />
          <aside className="relative z-10 w-64 max-w-[82vw] h-full bg-[#120634] border-r border-purple-400/35 shadow-2xl flex flex-col">
            {renderBrandHeader(false, true)}
            {renderModuleList(false)}
          </aside>
        </div>
      )}
    </>
  );
}
