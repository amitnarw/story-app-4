import '../global.css';

import { useFonts } from 'expo-font';
import { usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as TrackingTransparency from 'expo-tracking-transparency';
import { setAdvertiserTrackingEnabled } from '@react-native-google-mobile-ads/facebook';
import { useCallback, useEffect, useState } from 'react';
import { BackHandler, Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Extrapolation, interpolate, interpolateColor } from 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Transition, { type ScreenStyleInterpolator } from 'react-native-screen-transitions';
import { BlankStack } from 'react-native-screen-transitions/expo-router';

import { initAds } from '@/ads/adManager';
import { InterstitialHost } from '@/components/ads/InterstitialHost';
import { RewardedHost } from '@/components/ads/RewardedHost';
import { BrandSplash } from '@/components/ui/brand-splash';
import { RootBlurProvider } from '@/components/ui/blur-target-context';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { NoInternetScreen } from '@/components/ui/no-internet-screen';
import { APP_NAME } from '@/config/branding';
import { useI18n } from '@/i18n';
import { useIsOnline } from '@/lib/use-online';
import { useLibrary } from '@/store/library';
import { useSettings } from '@/store/settings';
import { useUIStore } from '@/store/ui';
import { ThemeProvider } from '@/theme/ThemeProvider';
import { fontAssets } from '@/theme/fonts';

SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ duration: 220, fade: true });

const iosHorizontalSlide: ScreenStyleInterpolator = ({
  progress,
  layouts: {
    screen: { width },
  },
}) => {
  'worklet';

  const translateX = interpolate(
    progress,
    [0, 1, 2],
    [width, 0, -width * 0.28],
    Extrapolation.CLAMP,
  );
  const scale = interpolate(progress, [1, 2], [1, 0.95], Extrapolation.CLAMP);
  const backdropColor = interpolateColor(
    progress,
    [0, 1],
    ['rgba(220,230,245,0)', 'rgba(30,40,70,0.22)'],
  );

  return {
    backdrop: {
      style: {
        backgroundColor: backdropColor,
      },
    },
    content: {
      style: {
        transform: [{ translateX }, { scale }],
      },
    },
  };
};

const fadeInterpolator: ScreenStyleInterpolator = ({ progress }) => {
  'worklet';
  const opacity = interpolate(progress, [0, 1, 2], [0, 1, 0.92], Extrapolation.CLAMP);
  const scale = interpolate(progress, [0, 1, 2], [0.97, 1, 0.97], Extrapolation.CLAMP);
  return {
    content: {
      style: {
        opacity,
        transform: [{ scale }],
      },
    },
  };
};

const storyZoomInterpolator: ScreenStyleInterpolator = (props) => {
  'worklet';
  const boundId = (props.active.route.params as { boundId?: string } | undefined)?.boundId;
  if (!boundId) {
    const scale = interpolate(props.progress, [0, 1, 2], [0.88, 1, 0.92], Extrapolation.CLAMP);
    const opacity = interpolate(props.progress, [0, 1, 2], [0, 1, 0], Extrapolation.CLAMP);
    return {
      backdrop: {
        style: {
          backgroundColor: '#DCE6F5',
          opacity: interpolate(props.progress, [0, 1], [0, 0.65], Extrapolation.CLAMP),
        },
      },
      content: {
        style: {
          opacity,
          transform: [{ scale }],
        },
      },
    };
  }

  return props.bounds({ id: boundId }).navigation.zoom({
    backdropColor: '#DCE6F5',
    backdropOpacity: 0.72,
    borderRadius: 26,
  });
};

function RootNavigator() {
  useEffect(() => {
    void initAds();
  }, []);

  return (
    <>
      <StatusBar style="dark" />
      <InterstitialHost>
        <BlankStack
          screenOptions={{
            gestureEnabled: Platform.OS === 'ios',
            gestureDirection: 'horizontal',
            screenStyleInterpolator: iosHorizontalSlide,
            transitionSpec: {
              open: Transition.Specs.DefaultSpec,
              close: Transition.Specs.DefaultSpec,
            },
          }}>
          <BlankStack.Screen
            name="index"
            options={{
              gestureEnabled: false,
              screenStyleInterpolator: fadeInterpolator,
            }}
          />
          <BlankStack.Screen
            name="get-in"
            options={{
              gestureEnabled: false,
              screenStyleInterpolator: fadeInterpolator,
            }}
          />
          <BlankStack.Screen
            name="(tabs)/home"
            options={{
              gestureEnabled: false,
              screenStyleInterpolator: fadeInterpolator,
            }}
          />
          <BlankStack.Screen
            name="story/[slug]"
            options={{
              gestureEnabled: false,
              transitionSpec: {
                open: { stiffness: 620, damping: 44, mass: 0.8 },
                close: { stiffness: 680, damping: 46, mass: 0.8 },
              },
              screenStyleInterpolator: storyZoomInterpolator,
            }}
          />
          <BlankStack.Screen name="favorites" />
          <BlankStack.Screen name="privacy" />
        </BlankStack>
      </InterstitialHost>
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const settingsHydrated = useSettings((state) => state.hydrated);
  const libraryHydrated = useLibrary((state) => state.hydrated);
  const { t } = useI18n();
  const isOnline = useIsOnline();
  const [forceReady, setForceReady] = useState(false);
  const [trackingRequested, setTrackingRequested] = useState(false);
  const [exitConfirm, setExitConfirm] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [brandSplashDone, setBrandSplashDone] = useState(false);
  const pathname = usePathname();
  const ready =
    (fontsLoaded || Boolean(fontError)) && settingsHydrated && libraryHydrated;

  useEffect(() => {
    const timer = setTimeout(() => setForceReady(true), 5000);
    return () => clearTimeout(timer);
  }, []);

  const show = ready || forceReady;

  useEffect(() => {
    if (!show) return;
    SplashScreen.hide();
  }, [show]);

  const finishBrandSplash = useCallback(() => setBrandSplashDone(true), []);

  const activeTab = useUIStore((state) => state.activeTab);
  const requestHome = useUIStore((state) => state.requestHome);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (pathname !== '/(tabs)/home' && pathname !== '/home') {
        return false;
      }
      if (!brandSplashDone) {
        return true;
      }
      if (exitConfirm) {
        setExitConfirm(false);
        setIsExiting(true);
        setTimeout(() => setIsExiting(false), 250);
        return true;
      }
      if (activeTab !== 0) {
        setExitConfirm(false);
        setIsExiting(false);
        requestHome();
        return true;
      }
      setExitConfirm(true);
      return true;
    });
    return () => subscription.remove();
  }, [pathname, activeTab, requestHome, brandSplashDone, exitConfirm]);

  useEffect(() => {
    if (!trackingRequested && Platform.OS === 'ios' && ready) {
      (async () => {
        try {
          const { status } = await TrackingTransparency.requestTrackingPermissionsAsync();
          setAdvertiserTrackingEnabled(status === 'granted');
        } catch {
          // Denied or unavailable
        }
        setTrackingRequested(true);
      })();
    }
  }, [ready, trackingRequested]);

  if (!show) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#EAF0FA' }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <RootBlurProvider>
            {isOnline ? <RootNavigator /> : <NoInternetScreen />}
            {isOnline ? <RewardedHost /> : null}
            {!brandSplashDone && <BrandSplash onFinish={finishBrandSplash} />}
            {(exitConfirm || isExiting) && (
              <ConfirmSheet
                visible={exitConfirm}
                title={t('common.exitTitle', { app: APP_NAME })}
                message={t('common.exitBody')}
                confirmLabel={t('common.exitYes')}
                cancelLabel={t('common.exitNo')}
                onCancel={() => {
                  setExitConfirm(false);
                  setIsExiting(true);
                  setTimeout(() => setIsExiting(false), 250);
                }}
                onConfirm={() => {
                  setExitConfirm(false);
                  setIsExiting(true);
                  setTimeout(() => {
                    setIsExiting(false);
                    BackHandler.exitApp();
                  }, 220);
                }}
              />
            )}
          </RootBlurProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
