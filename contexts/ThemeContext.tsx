
import React, { createContext, useContext, useEffect, useState } from 'react';
import { BrandColor } from '../types';

type Theme = 'light' | 'dark' | 'system';

// Map brand colors to specific Tailwind classes for usage in components
export const BRAND_COLORS: Record<BrandColor, { bg: string, text: string, from: string, via: string, to: string, ring: string, border: string, shadow: string }> = {
  violet: { bg: 'bg-violet-600', text: 'text-violet-600', from: 'from-violet-600', via: 'via-purple-600', to: 'to-indigo-600', ring: 'ring-violet-500', border: 'border-violet-200', shadow: 'shadow-violet-500/30' },
  blue: { bg: 'bg-blue-600', text: 'text-blue-600', from: 'from-blue-600', via: 'via-cyan-600', to: 'to-teal-600', ring: 'ring-blue-500', border: 'border-blue-200', shadow: 'shadow-blue-500/30' },
  emerald: { bg: 'bg-emerald-600', text: 'text-emerald-600', from: 'from-emerald-600', via: 'via-green-600', to: 'to-teal-600', ring: 'ring-emerald-500', border: 'border-emerald-200', shadow: 'shadow-emerald-500/30' },
  rose: { bg: 'bg-rose-600', text: 'text-rose-600', from: 'from-rose-600', via: 'via-pink-600', to: 'to-red-600', ring: 'ring-rose-500', border: 'border-rose-200', shadow: 'shadow-rose-500/30' },
  amber: { bg: 'bg-amber-600', text: 'text-amber-600', from: 'from-amber-600', via: 'via-orange-600', to: 'to-yellow-600', ring: 'ring-amber-500', border: 'border-amber-200', shadow: 'shadow-amber-500/30' },
  cyan: { bg: 'bg-cyan-600', text: 'text-cyan-600', from: 'from-cyan-600', via: 'via-sky-600', to: 'to-blue-600', ring: 'ring-cyan-500', border: 'border-cyan-200', shadow: 'shadow-cyan-500/30' },
};

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  isDark: boolean;
  fontScale: number; // 80 to 120 percentage
  setFontScale: (scale: number) => void;
  brandColor: BrandColor;
  setBrandColor: (color: BrandColor) => void;
  brandClasses: typeof BRAND_COLORS['violet'];
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Theme State
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('theme') as Theme) || 'system';
    }
    return 'system';
  });

  const [isDark, setIsDark] = useState(false);

  // Font Scale State (Percentage 80-120)
  const [fontScale, setFontScaleState] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('fontScale');
      return stored ? parseInt(stored) : 100;
    }
    return 100;
  });

  // Brand Color State
  const [brandColor, setBrandColorState] = useState<BrandColor>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('brandColor') as BrandColor) || 'violet';
    }
    return 'violet';
  });

  // Handle Theme Changes
  useEffect(() => {
    const root = window.document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const systemDark = mediaQuery.matches;
      const shouldBeDark = theme === 'dark' || (theme === 'system' && systemDark);
      
      setIsDark(shouldBeDark);

      // Update class
      if (shouldBeDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }

      // Update Mobile OS Theme Color
      const metaThemeColor = document.querySelector('meta[name="theme-color"]');
      if (metaThemeColor) {
        metaThemeColor.setAttribute('content', shouldBeDark ? '#020617' : '#ffffff');
      }
    };

    applyTheme();

    const listener = () => {
      if (theme === 'system') applyTheme();
    };

    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, [theme]);

  // Handle Font Scale Changes
  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = `${fontScale}%`;
  }, [fontScale]);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem('theme', newTheme);
  };

  const setFontScale = (newScale: number) => {
    setFontScaleState(newScale);
    localStorage.setItem('fontScale', newScale.toString());
  };

  const setBrandColor = (newColor: BrandColor) => {
    setBrandColorState(newColor);
    localStorage.setItem('brandColor', newColor);
  };

  const value = {
    theme,
    setTheme,
    isDark,
    fontScale,
    setFontScale,
    brandColor,
    setBrandColor,
    brandClasses: BRAND_COLORS[brandColor]
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};