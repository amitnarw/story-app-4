import type { ReactNode } from 'react';
import type { TextProps } from 'react-native';
import { Platform, StyleSheet, Text } from 'react-native';

import { cn } from '@/lib/cn';
import { useSettings } from '@/store/settings';
import {
  devanagariFonts,
  latinFonts,
  type FontRole,
} from '@/theme/fonts';

export type TextVariant =
  | 'display'
  | 'title'
  | 'headline'
  | 'subtitle'
  | 'body'
  | 'small'
  | 'caption'
  | 'label'
  | 'numeric'
  | 'quote'
  | 'button';

export type TextTone =
  | 'ink'
  | 'soft'
  | 'muted'
  | 'accent'
  | 'accentOn'
  | 'paper'
  | 'warm'
  | 'warmInk'
  | 'danger';

const variantClass: Record<TextVariant, string> = {
  display: 'font-display text-display',
  title: 'font-display text-title',
  headline: 'font-display text-headline',
  subtitle: 'font-sans-medium text-subtitle',
  body: 'font-sans text-body',
  small: 'font-sans text-small',
  caption: 'font-sans text-caption',
  label: 'font-sans-semibold text-label',
  numeric: 'font-sans-medium text-numeric tabular-nums',
  quote: 'font-display-italic text-headline',
  button: 'font-sans-semibold text-[14px] leading-5',
};

const variantFontSize: Record<TextVariant, number> = {
  display: 40,
  title: 30,
  headline: 21,
  subtitle: 16.5,
  body: 16,
  small: 14,
  caption: 12,
  label: 11.5,
  numeric: 13,
  quote: 21,
  button: 14,
};

const toneClass: Record<TextTone, string> = {
  ink: 'text-ink',
  soft: 'text-ink-soft',
  muted: 'text-muted',
  accent: 'text-accent',
  accentOn: 'text-accent-on',
  paper: 'text-paper',
  warm: 'text-warm',
  warmInk: 'text-warm-ink',
  danger: 'text-danger',
};

const defaultTone: Record<TextVariant, TextTone> = {
  display: 'ink',
  title: 'ink',
  headline: 'ink',
  subtitle: 'ink',
  body: 'soft',
  small: 'muted',
  caption: 'muted',
  label: 'muted',
  numeric: 'muted',
  quote: 'soft',
  button: 'paper',
};

const maxScale: Partial<Record<TextVariant, number>> = {
  display: 1.1,
  title: 1.15,
  headline: 1.2,
};

const variantFont: Record<TextVariant, FontRole> = {
  display: 'display',
  title: 'display',
  headline: 'display',
  subtitle: 'sans-medium',
  body: 'sans',
  small: 'sans',
  caption: 'sans',
  label: 'sans-semibold',
  numeric: 'sans-medium',
  quote: 'display-italic',
  button: 'sans-semibold',
};

const DEVANAGARI = /[\u0900-\u097F]/;

function hasDevanagari(node: ReactNode): boolean {
  if (typeof node === 'string') return DEVANAGARI.test(node);
  if (Array.isArray(node)) return node.some(hasDevanagari);
  return false;
}

export type AppTextProps = TextProps & {
  variant?: TextVariant;
  tone?: TextTone;
  /** Explicit font role, overriding the variant default. */
  font?: FontRole;
};

export function AppText({
  variant = 'body',
  tone,
  font,
  className,
  children,
  maxFontSizeMultiplier,
  style,
  ...rest
}: AppTextProps) {
  const language = useSettings((state) => state.language);
  const containsHindi = hasDevanagari(children);
  const useHindiFace = language === 'hi' || containsHindi;
  const families = useHindiFace ? devanagariFonts : latinFonts;
  const fontFamily = families[font ?? variantFont[variant]];

  const flatStyle = style ? StyleSheet.flatten(style) : undefined;
  const effectiveFontSize =
    typeof flatStyle?.fontSize === 'number'
      ? flatStyle.fontSize
      : variantFontSize[variant];

  // Devanagari glyphs have tall upper matras & shirorekha; ensure generous
  // lineHeight and top padding on Android/iOS so upper strokes never clip.
  const minHindiLineHeight = Math.ceil(effectiveFontSize * 1.65);
  const currentLineHeight =
    typeof flatStyle?.lineHeight === 'number' ? flatStyle.lineHeight : 0;

  const hindiAdjustment = containsHindi
    ? {
        lineHeight: Math.max(currentLineHeight, minHindiLineHeight),
        paddingTop:
          typeof flatStyle?.paddingTop === 'number'
            ? Math.max(flatStyle.paddingTop, 2)
            : 2,
        ...(Platform.OS === 'android' ? { includeFontPadding: true } : null),
      }
    : null;

  return (
    <Text
      className={cn(variantClass[variant], toneClass[tone ?? defaultTone[variant]], className)}
      style={[
        { fontFamily },
        style,
        hindiAdjustment,
      ]}
      maxFontSizeMultiplier={maxFontSizeMultiplier ?? maxScale[variant] ?? 1.35}
      {...rest}>
      {children}
    </Text>
  );
}
