'use client';

import React, { createContext, useContext, useState, useEffect, useSyncExternalStore } from 'react';

const emptySubscribe = () => () => {};

/** True after hydration, false during server rendering. */
function useMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

type LayoutContextType = {
  isSidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (v: boolean) => void;
  isMobile: boolean;
};

const LayoutContext = createContext<LayoutContextType | undefined>(undefined);

export function LayoutProvider({ children }: { children: React.ReactNode }) {
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const mounted = useMounted();

  useEffect(() => {
    const saved = localStorage.getItem('sidebarCollapsed');

    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth < 1280 && window.innerWidth >= 768) {
        setSidebarCollapsed(true);
      } else if (window.innerWidth >= 1280) {
        const stored = localStorage.getItem('sidebarCollapsed');
        if (stored) setSidebarCollapsed(stored === 'true');
        else setSidebarCollapsed(false);
      }
    };

    // Defer the initial sync out of the effect body to avoid a synchronous
    // setState during commit, then keep listening for resize events.
    const timer = setTimeout(() => {
      if (saved) setSidebarCollapsed(saved === 'true');
      handleResize();
    }, 0);

    window.addEventListener('resize', handleResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const toggleSidebar = () => {
    setSidebarCollapsed(prev => {
      const next = !prev;
      localStorage.setItem('sidebarCollapsed', String(next));
      return next;
    });
  };

  // To prevent hydration mismatch, we omit mobile checking on first render if strictly needed,
  // but simpler to just return the context and let components handle it carefully.

  return (
    <LayoutContext.Provider value={{ isSidebarCollapsed, toggleSidebar, setSidebarCollapsed, isMobile: mounted ? isMobile : false }}>
      {children}
    </LayoutContext.Provider>
  );
}

export function useLayout() {
  const context = useContext(LayoutContext);
  if (context === undefined) {
    throw new Error('useLayout must be used within a LayoutProvider');
  }
  return context;
}
