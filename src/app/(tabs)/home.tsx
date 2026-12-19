import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { BlurTargetView } from 'expo-blur';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useIsFocused } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useAnimatedRef,
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';

import { hasInterstitialTrigger, useInterstitial } from '@/ads/adManager';
import { adConfig } from '@/ads/config';
import { AdSlot } from '@/components/ads/AdSlot';
import { TabBar } from '@/components/nav/tab-bar';
import { HomeScreen } from '@/components/screens/HomeScreen';
import { SettingsScreen } from '@/components/screens/SettingsScreen';
import { ShelfScreen } from '@/components/screens/ShelfScreen';
import { AmbientBackdrop } from '@/components/ui/ambient-backdrop';
import { useRootBlurTarget } from '@/components/ui/blur-target-context';
import { useStories, type Story } from '@/content';
import { useSettings } from '@/store/settings';
import { useUIStore, type TabIndex } from '@/store/ui';

export default function TabsPagerScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const adsConsented = useSettings((state) => state.adsConsented);
  const pagerRef = useAnimatedRef<Animated.ScrollView>();
  const activeIndex = useUIStore((state) => state.activeTab);
  const setActiveTab = useUIStore((state) => state.setActiveTab);
  const homeRequestId = useUIStore((state) => state.homeRequestId);
  const interstitialRequestId = useUIStore((state) => state.interstitialRequestId);
  const interstitialHandledId = useUIStore((state) => state.interstitialHandledId);
  const markInterstitialHandled = useUIStore((state) => state.markInterstitialHandled);
  const { show } = useInterstitial({ firstOpen: false });
  const isFocused = useIsFocused();
  const stageRef = useRef<ComponentRef<typeof View> | null>(null);
  const { setTargetRef } = useRootBlurTarget();

  const stories = useStories();
  const [activeBackdropSlug, setActiveBackdropSlug] = useState<string | null>(null);
  const [bannerHeight, setBannerHeight] = useState(0);
  const [bannerLoaded, setBannerLoaded] = useState(false);

  const safeBottom = Math.max(insets.bottom, 6);
  const showBannerDock = adsConsented && bannerLoaded && bannerHeight > 0;
  const tabBarBottomOffset = showBannerDock ? safeBottom + bannerHeight + 10 : 0;
  const extraBottomSpace = showBannerDock ? bannerHeight + 10 : 0;

  const backdropStory =
    (activeBackdropSlug ? stories.find((s) => s.slug === activeBackdropSlug) : undefined) ??
    stories[0];

  const handleActiveStoryChange = useCallback((story: Story) => {
    setActiveBackdropSlug((prev) => (prev === story.slug ? prev : story.slug));
  }, []);

  useEffect(() => {
    if (isFocused) {
      setTargetRef(stageRef);
    }
  }, [isFocused, setTargetRef]);

  const scrollX = useSharedValue(activeIndex * width);

  useEffect(() => {
    if (interstitialRequestId === 0) return;
    if (interstitialRequestId === interstitialHandledId) return;
    if (activeIndex !== 0) return;
    if (!isFocused) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;

    const tryShow = () => {
      if (cancelled) return;
      if (!hasInterstitialTrigger()) {
        attempts += 1;
        if (attempts <= 5) {
          timer = setTimeout(tryShow, 1000);
        }
        return;
      }
      markInterstitialHandled(interstitialRequestId);
      const zone = adConfig.zones.interstitial;
      if (zone) void show(zone);
    };

    timer = setTimeout(tryShow, 400);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [
    interstitialRequestId,
    interstitialHandledId,
    activeIndex,
    isFocused,
    markInterstitialHandled,
    show,
  ]);

  const onChangeTab = useCallback(
    (index: number) => {
      if (index < 0 || index > 2) return;
      setActiveTab(index as TabIndex);
      pagerRef.current?.scrollTo({ x: index * width, animated: true });
    },
    [width, setActiveTab, pagerRef],
  );

  useEffect(() => {
    if (homeRequestId === 0) return;
    pagerRef.current?.scrollTo({ x: 0, animated: true });
  }, [homeRequestId, width, pagerRef]);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  const onMomentumScrollEnd = useCallback(
    (event: { nativeEvent: { contentOffset: { x: number } } }) => {
      if (width <= 0) return;
      const idx = Math.min(2, Math.max(0, Math.round(event.nativeEvent.contentOffset.x / width)));
      setActiveTab(idx as TabIndex);
    },
    [width, setActiveTab],
  );

  const stageContent = (
    <View style={{ flex: 1, backgroundColor: '#EAF0FA' }}>
      <AmbientBackdrop />
      {/* Subtle luminous cover wash reflecting the first visible story */}
      {backdropStory ? (
        <Image
          source={backdropStory.cardCover as any}
          style={[StyleSheet.absoluteFill as any, { opacity: 0.16 }]}
          contentFit="cover"
          cachePolicy="memory-disk"
          blurRadius={Platform.OS === 'ios' ? 28 : 14}
          transition={200}
        />
      ) : null}
      <LinearGradient
        colors={['rgba(176, 200, 232, 0.35)', 'rgba(222, 224, 244, 0.45)', 'rgba(241, 244, 252, 0.65)']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <Animated.ScrollView
        ref={pagerRef}
        horizontal
        pagingEnabled
        nestedScrollEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={scrollHandler}
        onMomentumScrollEnd={onMomentumScrollEnd as never}
        style={{ flex: 1 }}>
        <View style={{ width }}>
          <HomeScreen onActiveStoryChange={handleActiveStoryChange} extraBottomSpace={extraBottomSpace} />
        </View>
        <View style={{ width }}>
          <ShelfScreen />
        </View>
        <View style={{ width }}>
          <SettingsScreen />
        </View>
      </Animated.ScrollView>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#EAF0FA' }}>
      {Platform.OS === 'android' ? (
        <BlurTargetView ref={stageRef} style={{ flex: 1 }}>
          {stageContent}
        </BlurTargetView>
      ) : (
        stageContent
      )}

      <TabBar
        activeIndex={activeIndex}
        onChangeTab={onChangeTab}
        blurTarget={stageRef}
        scrollX={scrollX}
        pageWidth={width}
        bottomOffset={tabBarBottomOffset}
      />

      {adsConsented ? (
        <View
          pointerEvents={bannerLoaded ? 'box-none' : 'none'}
          onLayout={(e) => {
            const h = Math.round(e.nativeEvent.layout.height);
            setBannerHeight((prev) => (prev === h ? prev : h));
          }}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: safeBottom,
            alignItems: 'center',
            opacity: bannerLoaded ? 1 : 0,
            zIndex: 10000,
          }}>
          <AdSlot
            variant="dock"
            onAdLoaded={() => setBannerLoaded(true)}
            onAdFailedToLoad={() => {
              setBannerLoaded(false);
              setBannerHeight(0);
            }}
          />
        </View>
      ) : null}
    </View>
  );
}
