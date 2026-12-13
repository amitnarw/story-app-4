import { Manrope_400Regular } from '@expo-google-fonts/manrope/400Regular';
import { Manrope_500Medium } from '@expo-google-fonts/manrope/500Medium';
import { Manrope_600SemiBold } from '@expo-google-fonts/manrope/600SemiBold';
import { Manrope_700Bold } from '@expo-google-fonts/manrope/700Bold';
import { Manrope_800ExtraBold } from '@expo-google-fonts/manrope/800ExtraBold';
import {
  NotoSansDevanagari_400Regular,
  NotoSansDevanagari_500Medium,
  NotoSansDevanagari_600SemiBold,
} from '@expo-google-fonts/noto-sans-devanagari';
import {
  NotoSerifDevanagari_400Regular,
  NotoSerifDevanagari_500Medium,
  NotoSerifDevanagari_600SemiBold,
  NotoSerifDevanagari_700Bold,
} from '@expo-google-fonts/noto-serif-devanagari';

export const fontAssets = {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
  NotoSansDevanagari_400Regular,
  NotoSansDevanagari_500Medium,
  NotoSansDevanagari_600SemiBold,
  NotoSerifDevanagari_400Regular,
  NotoSerifDevanagari_500Medium,
  NotoSerifDevanagari_600SemiBold,
  NotoSerifDevanagari_700Bold,
};

/**
 * Font roles used by `AppText`. Latin roles use Manrope; when the active
 * language is Hindi or a string contains Devanagari script, the Devanagari
 * roles kick in instead (Manrope carries no Devanagari glyphs).
 */
export type FontRole =
  | 'display'
  | 'display-regular'
  | 'display-medium'
  | 'display-semibold'
  | 'display-bold'
  | 'display-italic'
  | 'sans'
  | 'sans-medium'
  | 'sans-semibold';

export const latinFonts: Record<FontRole, string> = {
  display: 'Manrope_700Bold',
  'display-regular': 'Manrope_400Regular',
  'display-medium': 'Manrope_500Medium',
  'display-semibold': 'Manrope_600SemiBold',
  'display-bold': 'Manrope_700Bold',
  'display-italic': 'Manrope_400Regular',
  sans: 'Manrope_400Regular',
  'sans-medium': 'Manrope_500Medium',
  'sans-semibold': 'Manrope_600SemiBold',
};

export const devanagariFonts: Record<FontRole, string> = {
  display: 'NotoSansDevanagari_500Medium',
  'display-regular': 'NotoSansDevanagari_400Regular',
  'display-medium': 'NotoSansDevanagari_500Medium',
  'display-semibold': 'NotoSansDevanagari_600SemiBold',
  'display-bold': 'NotoSansDevanagari_600SemiBold',
  'display-italic': 'NotoSansDevanagari_600SemiBold',
  sans: 'NotoSansDevanagari_400Regular',
  'sans-medium': 'NotoSansDevanagari_500Medium',
  'sans-semibold': 'NotoSansDevanagari_600SemiBold',
};
