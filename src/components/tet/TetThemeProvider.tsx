'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

interface TetThemeContextValue {
  effectsEnabled: boolean;
  toggleEffects: () => void;
}

const TetThemeContext = createContext<TetThemeContextValue>({
  effectsEnabled: true,
  toggleEffects: () => {},
});

const STORAGE_KEY = 'tigon_tet_2027_effects';

export function TetThemeProvider({ children }: { children: React.ReactNode }) {
  const [effectsEnabled, setEffectsEnabled] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'false') {
        setEffectsEnabled(false);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleEffects = () => {
    setEffectsEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  return (
    <TetThemeContext.Provider value={{ effectsEnabled, toggleEffects }}>
      {children}
    </TetThemeContext.Provider>
  );
}

export function useTetTheme() {
  return useContext(TetThemeContext);
}
