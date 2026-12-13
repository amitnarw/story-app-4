import * as SystemUI from 'expo-system-ui';
import { VariableContextProvider } from 'nativewind';
import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { Appearance } from 'react-native';

import { cssVariablesFor, lightPalette, type Palette, type Scheme } from './tokens';

type ThemeValue = {
  scheme: Scheme;
  colors: Palette;
  isDark: false;
};

const ThemeContext = createContext<ThemeValue | null>(null);

/**
 * Light-mode-only luminous pastel glass theme provider.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const colors = lightPalette;

  useEffect(() => {
    Appearance.setColorScheme('light');
    SystemUI.setBackgroundColorAsync(colors.paper).catch(() => {});
  }, [colors.paper]);

  const variables = useMemo(() => cssVariablesFor('light'), []);
  const value = useMemo<ThemeValue>(
    () => ({ scheme: 'light', colors, isDark: false }),
    [colors],
  );

  return (
    <ThemeContext.Provider value={value}>
      <VariableContextProvider value={variables}>
        {children}
      </VariableContextProvider>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) {
    throw new Error('useTheme must be used inside <ThemeProvider>');
  }
  return value;
}
