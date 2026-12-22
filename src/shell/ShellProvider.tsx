import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';

interface ShellContextValue {
  guideOpen: boolean;
  openGuide: () => void;
  /** Closes the guide and returns focus to the dock's Guide button. */
  closeGuide: () => void;
  guideButtonRef: RefObject<HTMLButtonElement>;
  /** The shell's one polite live region (MS-4: one message per change). */
  announce: (message: string) => void;
}

const ShellContext = createContext<ShellContextValue | null>(null);

export const GUIDE_ID = 'guide';

/**
 * State shared by the dock and the guide panel. The shell is never swapped by
 * the mode, so this sits outside every variant.
 */
export function ShellProvider({ children }: { children: ReactNode }) {
  const [guideOpen, setGuideOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const guideButtonRef = useRef<HTMLButtonElement>(null);

  const openGuide = useCallback(() => setGuideOpen(true), []);
  const closeGuide = useCallback(() => {
    setGuideOpen(false);
    // On small screens the dock is hidden while the sheet is open, so wait for
    // it to render again before moving focus back to its Guide button.
    requestAnimationFrame(() => guideButtonRef.current?.focus());
  }, []);

  const announce = useCallback((message: string) => {
    // Clear first so repeating the same message is announced again.
    setAnnouncement('');
    requestAnimationFrame(() => setAnnouncement(message));
  }, []);

  const value = useMemo(
    () => ({ guideOpen, openGuide, closeGuide, guideButtonRef, announce }),
    [guideOpen, openGuide, closeGuide, announce],
  );

  return (
    <ShellContext.Provider value={value}>
      {children}
      <p role="status" className="visually-hidden">
        {announcement}
      </p>
    </ShellContext.Provider>
  );
}

export function useShell(): ShellContextValue {
  const ctx = useContext(ShellContext);
  if (!ctx) throw new Error('useShell must be used inside <ShellProvider>');
  return ctx;
}
