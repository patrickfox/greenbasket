import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { MODE_STORAGE_KEY, resolveMode, searchForMode } from './resolveMode';
import type { Mode } from './resolveMode';

interface ModeContextValue {
  mode: Mode;
  setMode: (mode: Mode) => void;
}

const ModeContext = createContext<ModeContextValue | null>(null);

function readStored(): string | null {
  try {
    return localStorage.getItem(MODE_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStored(mode: Mode) {
  try {
    localStorage.setItem(MODE_STORAGE_KEY, mode);
  } catch {
    // Storage can be unavailable (private browsing, blocked site data). The
    // URL param still carries the mode, so nothing else needs to happen.
  }
}

/**
 * Owns the global accessible/inaccessible mode. Must render inside the router
 * so it can keep `?mode=` in sync on every navigation.
 */
export function ModeProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>(() => resolveMode(location.search, readStored()));

  useEffect(() => {
    writeStored(mode);
  }, [mode]);

  // Keep the URL in step with the mode. Links inside the app don't carry the
  // param, so re-apply it after each navigation. Replace, never push, so the
  // mode switch doesn't add history entries.
  useEffect(() => {
    const wanted = searchForMode(location.search, mode);
    if (wanted !== location.search) {
      navigate(
        { pathname: location.pathname, search: wanted, hash: location.hash },
        { replace: true, preventScrollReset: true },
      );
    }
  }, [mode, location.pathname, location.search, location.hash, navigate]);

  const value = useMemo(() => ({ mode, setMode }), [mode]);
  return <ModeContext.Provider value={value}>{children}</ModeContext.Provider>;
}

export function useMode(): ModeContextValue {
  const ctx = useContext(ModeContext);
  if (!ctx) throw new Error('useMode must be used inside <ModeProvider>');
  return ctx;
}
