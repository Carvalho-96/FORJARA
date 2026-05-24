import React, { createContext, useContext, useState, useEffect } from 'react';

export type CategoryTheme = 'default' | 'lideranca' | 'saude' | 'foco' | 'financas' | 'filosofia';

interface ThemeTokens {
  primary: string;        // Hex ou RGB para o Tailwind (mapeado para orange-500)
  secondary: string;      // mapeado para orange-400
  primaryDark: string;    // mapeado para orange-600
  dim: string;            // mapeado para orange-900 (blur/glow)
  fontSans: string;
  fontMono: string;
}

const THEMES: Record<CategoryTheme, ThemeTokens> = {
  default: {
    primary: '#f97316',      // orange-500
    secondary: '#fb923c',    // orange-400
    primaryDark: '#ea580c',  // orange-600
    dim: '#7c2d12',          // orange-900
    fontSans: '"Inter", ui-sans-serif, system-ui, sans-serif',
    fontMono: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
  },
  financas: {
    primary: '#eab308',      // yellow-500
    secondary: '#facc15',    // yellow-400
    primaryDark: '#ca8a04',  // yellow-600
    dim: '#713f12',          // yellow-900
    fontSans: '"Space Grotesk", sans-serif',
    fontMono: '"Space Grotesk", monospace', // More angular tech feel
  },
  filosofia: {
    primary: '#a855f7',      // purple-500
    secondary: '#c084fc',    // purple-400
    primaryDark: '#9333ea',  // purple-600
    dim: '#581c87',          // purple-900
    fontSans: '"Playfair Display", serif',
    fontMono: '"Inter", sans-serif', 
  },
  saude: {
    primary: '#22c55e',      // green-500
    secondary: '#4ade80',    // green-400
    primaryDark: '#16a34a',  // green-600
    dim: '#14532d',          // green-900
    fontSans: '"Inter", sans-serif',
    fontMono: '"JetBrains Mono", monospace',
  },
  foco: {
    primary: '#0ea5e9',      // sky-500
    secondary: '#38bdf8',    // sky-400
    primaryDark: '#0284c7',  // sky-600
    dim: '#0c4a6e',          // sky-900
    fontSans: '"Inter", sans-serif',
    fontMono: '"JetBrains Mono", monospace',
  },
  lideranca: {
    primary: '#ef4444',      // red-500
    secondary: '#f87171',    // red-400
    primaryDark: '#dc2626',  // red-600
    dim: '#7f1d1d',          // red-900
    fontSans: '"Space Grotesk", sans-serif',
    fontMono: '"JetBrains Mono", monospace',
  }
};

interface ThemeContextType {
  activeTheme: CategoryTheme;
  setTheme: (theme: CategoryTheme) => void;
  resetTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  activeTheme: 'default',
  setTheme: () => {},
  resetTheme: () => {},
});

export const useLiquidTheme = () => useContext(ThemeContext);

export function ThemeOrchestrator({ children }: { children: React.ReactNode }) {
  const [activeTheme, setActiveTheme] = useState<CategoryTheme>('default');

  useEffect(() => {
    const tokens = THEMES[activeTheme] || THEMES.default;
    const root = document.documentElement;
    
    // Add global transition class to root for smooth liquid UI transitions
    root.classList.add('transition-theme');

    root.style.setProperty('--theme-primary', tokens.primary);
    root.style.setProperty('--theme-secondary', tokens.secondary);
    root.style.setProperty('--theme-primary-dark', tokens.primaryDark);
    root.style.setProperty('--theme-dim', tokens.dim);
    
    root.style.setProperty('--theme-font-sans', tokens.fontSans);
    root.style.setProperty('--theme-font-mono', tokens.fontMono);

  }, [activeTheme]);

  const setTheme = (theme: CategoryTheme) => setActiveTheme(theme);
  const resetTheme = () => setActiveTheme('default');

  return (
    <ThemeContext.Provider value={{ activeTheme, setTheme, resetTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
