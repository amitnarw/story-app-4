export type Scheme = 'light';

export type Palette = {
  paper: string;
  surface: string;
  surface2: string;
  surface3: string;
  surfaceGlass: string;
  glassFill: string;
  glassFillStrong: string;
  glassBorder: string;
  glassHighlight: string;
  ink: string;
  inkSoft: string;
  muted: string;
  line: string;
  warm: string;
  warmInk: string;
  control: string;
  controlInk: string;
  clay: string;
  accent: string;
  accentGlow: string;
  accentOn: string;
  cobalt: string;
  violet: string;
  rose: string;
  amber: string;
  danger: string;
  mango: string;
  sky: string;
  leaf: string;
  pillHighlight: string;
  pillHighlightInk: string;
  dockDark: string;
};

export const lightPalette: Palette = {
  paper: '#EAF0FA',
  surface: '#FFFFFF',
  surface2: '#E9EEF8',
  surface3: '#DCE4F4',
  surfaceGlass: 'rgba(255, 255, 255, 0.78)',
  glassFill: 'rgba(255, 255, 255, 0.72)',
  glassFillStrong: 'rgba(255, 255, 255, 0.90)',
  glassBorder: 'rgba(255, 255, 255, 0.88)',
  glassHighlight: 'rgba(255, 255, 255, 0.96)',
  ink: '#151928',
  inkSoft: '#2C3347',
  muted: '#66708A',
  line: 'rgba(21, 25, 40, 0.09)',
  warm: '#F6EFF6',
  warmInk: '#1A1E2E',
  control: 'rgba(255, 255, 255, 0.78)',
  controlInk: '#151928',
  clay: '#C84B78',
  accent: '#C84B78',
  accentGlow: 'rgba(200, 75, 120, 0.14)',
  accentOn: '#FFFFFF',
  cobalt: '#235A9F',
  violet: '#7D6CC2',
  rose: '#DB5E8A',
  amber: '#DF9B35',
  danger: '#DC3E42',
  mango: 'rgba(250, 242, 161, 0.55)',
  sky: '#7CA3D6',
  leaf: '#3C9E69',
  pillHighlight: '#FAF29D',
  pillHighlightInk: '#1B2030',
  dockDark: 'rgba(54, 62, 82, 0.84)',
};

export const palettes: Record<Scheme, Palette> = {
  light: lightPalette,
};

export function cssVariablesFor(_scheme: Scheme = 'light') {
  const p = lightPalette;

  return {
    '--color-paper': p.paper,
    '--color-surface': p.surface,
    '--color-surface-2': p.surface2,
    '--color-surface-3': p.surface3,
    '--color-ink': p.ink,
    '--color-ink-soft': p.inkSoft,
    '--color-muted': p.muted,
    '--color-line': p.line,
    '--color-warm': p.warm,
    '--color-warm-ink': p.warmInk,
    '--color-control': p.control,
    '--color-control-ink': p.controlInk,
    '--color-clay': p.clay,
    '--color-accent': p.accent,
    '--color-accent-on': p.accentOn,
    '--color-danger': p.danger,
  } satisfies Record<`--${string}`, string>;
}
