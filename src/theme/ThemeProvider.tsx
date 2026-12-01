import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme, View } from 'react-native';
import { vars } from 'nativewind';

import { hexToRgbChannels, palette, tokens, type ColorScheme, type Token } from './colors';

type Theme = {
  scheme: ColorScheme;
  /** Düz renk gereken yerler için (tab bar, SVG, StatusBar). */
  colors: Record<Token, string>;
};

const ThemeContext = createContext<Theme | null>(null);

function buildVars(scheme: ColorScheme) {
  return vars(
    Object.fromEntries(tokens.map((t) => [`--c-${t}`, hexToRgbChannels(palette[scheme][t])])),
  );
}

const themeVars: Record<ColorScheme, ReturnType<typeof vars>> = {
  light: buildVars('light'),
  dark: buildVars('dark'),
};

/**
 * Sistemin açık/koyu ayarını takip eder ve renk değişkenlerini alt ağaca uygular.
 * İleride Ayarlar'dan elle seçim eklenince `scheme` buradan değiştirilecek.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const scheme: ColorScheme = system === 'dark' ? 'dark' : 'light';

  const value = useMemo<Theme>(() => ({ scheme, colors: palette[scheme] }), [scheme]);

  return (
    <ThemeContext.Provider value={value}>
      <View style={[{ flex: 1 }, themeVars[scheme]]}>{children}</View>
    </ThemeContext.Provider>
  );
}

export function useTheme(): Theme {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme, ThemeProvider içinde kullanılmalı');
  return ctx;
}
