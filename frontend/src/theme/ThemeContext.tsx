import React, { createContext, useContext, useEffect, useState } from 'react';
import { colors } from './tokens';
import { storage } from '../utils/storage';

export interface AppThemeColors {
  background: string;
  card: string;
  surface: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  borderLight: string;
  primary: string;
  primaryLight: string;
  primaryDark: string;
  success: string;
  successLight: string;
  warning: string;
  warningLight: string;
  missed: string;
  missedLight: string;
  subtleBg: string;
  inputBg: string;
}

const LIGHT_THEME: AppThemeColors = {
  background: colors.background,
  card: colors.card,
  surface: colors.surface,
  textPrimary: colors.textPrimary,
  textSecondary: colors.textSecondary,
  textMuted: colors.textMuted,
  border: colors.border,
  borderLight: colors.borderLight,
  primary: colors.primary,
  primaryLight: colors.primaryLight,
  primaryDark: colors.primaryDark,
  success: colors.success,
  successLight: colors.successLight,
  warning: colors.warning,
  warningLight: colors.warningLight,
  missed: colors.missed,
  missedLight: colors.missedLight,
  subtleBg: '#F8F7FF',
  inputBg: '#FFFFFF',
};

const DARK_THEME: AppThemeColors = {
  background: colors.darkBackground,
  card: colors.darkCard,
  surface: colors.darkCard,
  textPrimary: colors.darkTextPrimary,
  textSecondary: colors.darkTextSecondary,
  textMuted: '#6C6885',
  border: colors.darkBorder,
  borderLight: '#252238',
  primary: colors.primary,
  primaryLight: '#2D2554',
  primaryDark: '#A78BFA',
  success: colors.success,
  successLight: '#143322',
  warning: colors.warning,
  warningLight: '#362712',
  missed: colors.missed,
  missedLight: '#3B1D26',
  subtleBg: '#171524',
  inputBg: '#181624',
};

interface ThemeContextValue {
  isDark: boolean;
  themeColors: AppThemeColors;
  setDarkMode: (dark: boolean) => Promise<void>;
  toggleTheme: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue>({
  isDark: false,
  themeColors: LIGHT_THEME,
  setDarkMode: async () => {},
  toggleTheme: async () => {},
});

export const AppThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    storage.getItem('app_theme').then((saved) => {
      if (saved === 'dark') setIsDark(true);
    });
  }, []);

  const setDarkMode = async (dark: boolean) => {
    setIsDark(dark);
    await storage.setItem('app_theme', dark ? 'dark' : 'light');
  };

  const toggleTheme = async () => {
    await setDarkMode(!isDark);
  };

  return (
    <ThemeContext.Provider
      value={{
        isDark,
        themeColors: isDark ? DARK_THEME : LIGHT_THEME,
        setDarkMode,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export function useAppTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
