import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { stopNarration as stopWhileNarration } from '../whileLoop/src/audio.js';
import { stopNarration as stopForNarration } from '../forLoop/src/audio.js';
import { ModuleSidebar, PYTHON_MODULES } from './components/ModuleSidebar.jsx';

const WhileLoopApp = lazy(() =>
  import('../whileLoop/src/App.jsx').then((mod) => ({ default: mod.App }))
);
const ForLoopApp = lazy(() =>
  import('../forLoop/src/App.jsx').then((mod) => ({ default: mod.App }))
);

export function resolveModuleFromPath(pathname) {
  const clean = String(pathname || '').toLowerCase().replace(/\/+$/, '');
  if (clean === '/for-loop' || clean.endsWith('/for-loop')) return 'for-loop';
  if (clean === '/while-loop' || clean.endsWith('/while-loop')) return 'while-loop';
  return 'while-loop';
}

export function getRouteForModule(moduleId) {
  const match = PYTHON_MODULES.find((m) => m.id === moduleId);
  return match ? match.path : '/while-loop';
}

export function App() {
  const [activeModule, setActiveModule] = useState(() =>
    resolveModuleFromPath(typeof window !== 'undefined' ? window.location.pathname : '/while-loop')
  );
  const [activePhase, setActivePhase] = useState('intro');
  const [entryPhase, setEntryPhase] = useState('intro');
  const [collapsed, setCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 && window.innerWidth < 1024 : false
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sharedMuted, setSharedMuted] = useState(false);

  const showSidebar = activePhase !== 'intro';

  // Normalize root "/" cleanly onto "/while-loop" on initial load without reload
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    if (path === '/') {
      window.history.replaceState(null, '', '/while-loop');
    }
  }, []);

  // Support browser Back / Forward navigation cleanly
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handlePopState = (event) => {
      stopWhileNarration(true);
      stopForNarration(true);
      const nextModule = resolveModuleFromPath(window.location.pathname);
      const targetPhase = event.state?.entryPhase || 'wonder';
      setEntryPhase(targetPhase);
      setActivePhase(targetPhase);
      setActiveModule(nextModule);
      setMobileOpen(false);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleSelectModule = useCallback(
    (moduleId) => {
      if (moduleId === activeModule) {
        setMobileOpen(false);
        return;
      }
      stopWhileNarration(true);
      stopForNarration(true);
      const nextRoute = getRouteForModule(moduleId);
      if (typeof window !== 'undefined' && window.location.pathname !== nextRoute) {
        window.history.pushState({ moduleId, entryPhase: 'wonder' }, '', nextRoute);
      }
      setEntryPhase('wonder');
      setActivePhase('wonder');
      setActiveModule(moduleId);
      setMobileOpen(false);
    },
    [activeModule]
  );

  const handlePhaseChange = useCallback((nextPhase) => {
    const normalized = nextPhase || 'intro';
    setActivePhase(normalized);
    if (normalized === 'intro') {
      setEntryPhase('intro');
      setMobileOpen(false);
    }
  }, []);

  const handleToggleMuted = useCallback(() => {
    setSharedMuted((prev) => !prev);
  }, []);

  return (
    <div className="min-h-screen w-full flex bg-[#110632] text-slate-100">
      {showSidebar && (
        <ModuleSidebar
          activeModule={activeModule}
          onSelectModule={handleSelectModule}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((c) => !c)}
          mobileOpen={mobileOpen}
          onOpenMobile={() => setMobileOpen(true)}
          onCloseMobile={() => setMobileOpen(false)}
        />
      )}

      <div className="flex-1 min-w-0 flex flex-col relative">
        <Suspense
          fallback={
            <div className="flex-1 flex items-center justify-center p-8 text-purple-200 font-display text-lg">
              Loading Python module...
            </div>
          }
        >
          {activeModule === 'while-loop' ? (
            <WhileLoopApp
              embedded={showSidebar}
              initialPhase={entryPhase}
              externalMuted={sharedMuted}
              onExternalToggleMute={handleToggleMuted}
              onPhaseChange={handlePhaseChange}
            />
          ) : (
            <ForLoopApp
              embedded={showSidebar}
              initialPhase={entryPhase}
              externalMuted={sharedMuted}
              onExternalToggleMute={handleToggleMuted}
              onPhaseChange={handlePhaseChange}
            />
          )}
        </Suspense>
      </div>
    </div>
  );
}
