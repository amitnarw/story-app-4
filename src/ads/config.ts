import Constants from 'expo-constants';

export interface AdConfig {
  provider: 'mock' | 'admob' | 'webview';
  testMode: boolean;
  zones: {
    appOpen: string;
    interstitial: string;
    banner: string;
    native: string;
    rewarded: string;
  };
  interstitialCapPerSession: number;
  interstitialOnFirstOpen: boolean;
}

// AdMob ad unit IDs
const defaults: AdConfig = {
  provider: 'admob',
  testMode: false,
  zones: {
    appOpen: 'ca-app-pub-9461789746935863/3260877521',
    interstitial: 'ca-app-pub-9461789746935863/9283360393',
    banner: 'ca-app-pub-9461789746935863/7492036073',
    native: 'ca-app-pub-9461789746935863/1588687297',
    rewarded: 'ca-app-pub-9461789746935863/4278445729',
  },
  interstitialCapPerSession: 3,
  interstitialOnFirstOpen: false,
};

const extra = (Constants.expoConfig?.extra?.ads ?? {}) as Partial<AdConfig> & {
  zones?: Partial<AdConfig['zones']>;
};

export const adConfig: AdConfig = {
  ...defaults,
  ...extra,
  zones: {
    ...defaults.zones,
    ...(extra.zones ?? {}),
  },
};
