import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Language } from '@/i18n/types';

export type ThemePreference = 'light';

export const SETTINGS_KEY = 'storyapp4.settings';

export type ReaderFontSize = 'normal' | 'large' | 'xlarge';

export const MIN_TEXT_SCALE = 0.8;
export const MAX_TEXT_SCALE = 1.4;
const TEXT_SCALE_STEP = 0.1;

const scaleForPreset: Record<ReaderFontSize, number> = {
  normal: 1.0,
  large: 1.15,
  xlarge: 1.3,
};

type SettingsState = {
  hydrated: boolean;
  onboarded: boolean;
  adsConsented: boolean;
  mature: boolean;
  theme: ThemePreference;
  haptics: boolean;
  language: Language;
  readerFontSize: ReaderFontSize;
  readerTextScale: number;
  audioUnlockedUntil: Record<string, number>;
  defaultsSeeded: boolean;
  enter: () => void;
  setAdsConsented: (consented: boolean) => void;
  setTheme: (theme: ThemePreference) => void;
  setHaptics: (enabled: boolean) => void;
  setLanguage: (language: Language) => void;
  setMature: (enabled: boolean) => void;
  setReaderFontSize: (size: ReaderFontSize) => void;
  increaseTextScale: () => void;
  decreaseTextScale: () => void;
  seedDefaults: () => void;
  unlockAudio: (slug: string, days: number) => void;
  resetAll: () => void;
  markHydrated: () => void;
};

const defaults = {
  onboarded: false,
  adsConsented: true,
  mature: true,
  theme: 'light' as ThemePreference,
  haptics: true,
  language: 'hi' as Language,
  readerFontSize: 'normal' as ReaderFontSize,
  readerTextScale: 1.0,
  audioUnlockedUntil: {} as Record<string, number>,
  defaultsSeeded: false,
};

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaults,
      hydrated: false,
      enter: () => set({ onboarded: true }),
      setAdsConsented: (adsConsented: boolean) => set({ adsConsented }),
      setTheme: () => set({ theme: 'light' }),
      setHaptics: (haptics) => set({ haptics }),
      setLanguage: (language) => set({ language }),
      setMature: (mature) => set({ mature }),
      setReaderFontSize: (readerFontSize) =>
        set({
          readerFontSize,
          readerTextScale: scaleForPreset[readerFontSize],
        }),
      increaseTextScale: () =>
        set((state) => {
          const next = Math.min(
            MAX_TEXT_SCALE,
            Math.round((state.readerTextScale + TEXT_SCALE_STEP) * 100) / 100,
          );
          return {
            readerTextScale: next,
            readerFontSize: next >= 1.25 ? 'xlarge' : next >= 1.1 ? 'large' : 'normal',
          };
        }),
      decreaseTextScale: () =>
        set((state) => {
          const next = Math.max(
            MIN_TEXT_SCALE,
            Math.round((state.readerTextScale - TEXT_SCALE_STEP) * 100) / 100,
          );
          return {
            readerTextScale: next,
            readerFontSize: next >= 1.25 ? 'xlarge' : next >= 1.1 ? 'large' : 'normal',
          };
        }),
      seedDefaults: () => set({ language: 'hi', theme: 'light', defaultsSeeded: true }),
      unlockAudio: (slug, days) =>
        set((state) => ({
          audioUnlockedUntil: {
            ...state.audioUnlockedUntil,
            [slug]: Date.now() + days * 24 * 60 * 60 * 1000,
          },
        })),
      resetAll: () => {
        void Storage.removeItem(SETTINGS_KEY);
        set({ ...defaults, hydrated: true });
      },
      markHydrated: () => set({ hydrated: true }),
    }),
    {
      name: SETTINGS_KEY,
      storage: createJSONStorage(() => Storage),
      partialize: ({ hydrated, ...rest }) => rest,
      onRehydrateStorage: () => (state) => {
        state?.setAdsConsented?.(true);
        state?.setTheme?.('light');
        if (state && !state.defaultsSeeded) {
          state.seedDefaults();
        }
        state?.markHydrated();
      },
    },
  ),
);
