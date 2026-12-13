import {
  Fragment,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ComponentType,
  type ReactElement,
} from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type ScrollViewInstance,
  type ViewProps,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurTargetView } from 'expo-blur';
import { router, useLocalSearchParams } from 'expo-router';
import MaskedView from '@react-native-masked-view/masked-view';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  Clock,
  Headphones,
  Heart,
  Minus,
  Plus,
} from 'lucide-react-native';

import { markStoryClosedForInterstitial, showRewarded } from '@/ads/adManager';
import { AdSlot } from '@/components/ads/AdSlot';
import { InlineNativeAdCard } from '@/components/ads/InlineNativeAdCard';
import { StoryAudioPlayer } from '@/components/stories/StoryAudioPlayer';
import { StoryBlock } from '@/components/stories/StoryBlock';
import { AmbientBackdrop } from '@/components/ui/ambient-backdrop';
import { AppText } from '@/components/ui/app-text';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { GlassSurface } from '@/components/ui/glass-surface';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useStories, useStory, type Story } from '@/content';
import { useI18n } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { useNow } from '@/lib/use-now';
import { useIsFavorite, useLibrary } from '@/store/library';
import { MAX_TEXT_SCALE, MIN_TEXT_SCALE, useSettings } from '@/store/settings';
import { useTheme } from '@/theme/ThemeProvider';

const FadeMaskView = MaskedView as unknown as ComponentType<
  ViewProps & {
    maskElement: ReactElement;
    androidRenderingMode?: 'software' | 'hardware';
  }
>;

function close() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/home');
  }
}

const StoryBackdrop = memo(function StoryBackdrop({ source }: { source: any }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <AmbientBackdrop />
      <Image
        source={source}
        style={[StyleSheet.absoluteFill as any, { opacity: 0.16 }]}
        contentFit="cover"
        cachePolicy="memory-disk"
        blurRadius={Platform.OS === 'ios' ? 28 : 14}
      />
      <LinearGradient
        colors={['rgba(182, 204, 236, 0.3)', 'rgba(226, 224, 244, 0.5)', 'rgba(241, 244, 252, 0.86)']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
});

const StoryHeroImage = memo(function StoryHeroImage({
  source,
  title,
}: {
  source: any;
  title: string;
}) {
  return (
    <FadeMaskView
      androidRenderingMode="hardware"
      style={StyleSheet.absoluteFill}
      maskElement={
        <LinearGradient
          colors={['rgba(0, 0, 0, 1)', 'rgba(0, 0, 0, 0.92)', 'rgba(0, 0, 0, 0)']}
          locations={[0, 0.48, 1]}
          style={StyleSheet.absoluteFill}
        />
      }>
      <Image
        source={source}
        style={StyleSheet.absoluteFill as any}
        contentFit="cover"
        cachePolicy="memory-disk"
        alt={title}
      />
      <LinearGradient
        colors={['rgba(255, 255, 255, 0.08)', 'rgba(234, 240, 250, 0)', 'rgba(234, 240, 250, 0.72)']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
    </FadeMaskView>
  );
});

const StoryReaderChapters = memo(function StoryReaderChapters({
  chapters,
  chapterOffsets,
  adAfterIndexes,
  scale,
}: {
  chapters: Story['chapters'];
  chapterOffsets: number[];
  adAfterIndexes: Set<number>;
  scale: number;
}) {
  return (
    <>
      {chapters.map((chapter, chapterIdx) => {
        const offset = chapterOffsets[chapterIdx] ?? 0;
        return (
          <Fragment key={`chapter-${chapterIdx}`}>
            {chapter.blocks.map((block, blockIdx) => {
              const globalIdx = offset + blockIdx;
              const isFirst = globalIdx === 0;
              const showAdAfter = adAfterIndexes.has(globalIdx);
              return (
                <Fragment key={`block-${globalIdx}`}>
                  <StoryBlock
                    block={
                      isFirst && block.kind === 'paragraph'
                        ? { ...block, dropCap: true }
                        : block
                    }
                    scale={scale}
                  />
                  {showAdAfter && (
                    <View style={{ marginVertical: 14 }}>
                      <InlineNativeAdCard index={globalIdx} />
                    </View>
                  )}
                </Fragment>
              );
            })}
          </Fragment>
        );
      })}
    </>
  );
});

export default function StoryScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { width } = useWindowDimensions();

  const story = useStory(slug);
  const allStories = useStories();
  const adsConsented = useSettings((state) => state.adsConsented);
  const scale = useSettings((state) => state.readerTextScale);
  const increaseTextScale = useSettings((state) => state.increaseTextScale);
  const decreaseTextScale = useSettings((state) => state.decreaseTextScale);
  const audioUnlockedUntil = useSettings((state) => state.audioUnlockedUntil);
  const unlockAudio = useSettings((state) => state.unlockAudio);
  const saved = useIsFavorite(slug ?? '');
  const toggleFavorite = useLibrary((state) => state.toggleFavorite);
  const setReadingProgress = useLibrary((state) => state.setReadingProgress);

  const [readerReady, setReaderReady] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [unlockVisible, setUnlockVisible] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);

  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const storyStageRef = useRef<ComponentRef<typeof View> | null>(null);
  const contentTopYRef = useRef(0);
  const progressPercentRef = useRef(0);
  const latestRatioRef = useRef(0);
  const lastSavedAtRef = useRef(0);
  const storySlugRef = useRef(story?.slug);

  const now = useNow(30_000);
  const { t } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const nextStory = useMemo(() => {
    if (!story || allStories.length < 2) return undefined;
    const idx = allStories.findIndex((s) => s.slug === story.slug);
    return allStories[(idx + 1) % allStories.length];
  }, [allStories, story]);

  useEffect(() => {
    storySlugRef.current = story?.slug;
  }, [story?.slug]);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const rafId = requestAnimationFrame(() => {
      timer = setTimeout(() => {
        if (!cancelled) setReaderReady(true);
      }, 190);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      if (timer) clearTimeout(timer);
    };
  }, [slug]);

  const flushReadingProgress = useCallback(
    (force = false) => {
      const activeSlug = storySlugRef.current;
      if (!activeSlug) return;
      const tNow = Date.now();
      if (!force && tNow - lastSavedAtRef.current < 2000) return;
      lastSavedAtRef.current = tNow;
      if (latestRatioRef.current > 0) {
        setReadingProgress(activeSlug, latestRatioRef.current);
      }
    },
    [setReadingProgress],
  );

  useEffect(() => {
    return () => {
      flushReadingProgress(true);
      markStoryClosedForInterstitial();
    };
  }, [flushReadingProgress]);

  const canDecrease = scale > MIN_TEXT_SCALE + 0.01;
  const canIncrease = scale < MAX_TEXT_SCALE - 0.01;

  const chapterBlockCounts = useMemo(
    () => story?.chapters.map((ch) => ch.blocks.length) ?? [],
    [story?.chapters],
  );

  const chapterOffsets = useMemo(() => {
    return chapterBlockCounts.reduce((acc, n) => {
      acc.push(acc.length ? acc[acc.length - 1] + n : 0);
      return acc;
    }, [] as number[]);
  }, [chapterBlockCounts]);

  const adAfterIndexes = useMemo(() => {
    const total = chapterBlockCounts.reduce((sum, count) => sum + count, 0);
    const set = new Set<number>();
    if (!adsConsented) return set;
    if (total > 6) set.add(6);
    if (total > 18) set.add(18);
    return set;
  }, [chapterBlockCounts, adsConsented]);

  const onScroll = useCallback(
    (event: any) => {
      const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
      const maxScroll = Math.max(1, contentSize.height - layoutMeasurement.height);
      const ratio = Math.min(1, Math.max(0, contentOffset.y / maxScroll));
      latestRatioRef.current = ratio;

      const pct = Math.round(ratio * 100);
      if (Math.abs(pct - progressPercentRef.current) >= 2 || pct === 0 || pct === 100) {
        progressPercentRef.current = pct;
        setProgressPercent(pct);
      }
      flushReadingProgress(false);
    },
    [flushReadingProgress],
  );

  const onScrollEnd = useCallback(() => {
    flushReadingProgress(true);
  }, [flushReadingProgress]);

  const unlockedUntil = story ? (audioUnlockedUntil[story.slug] ?? 0) : 0;
  const audioLocked = adsConsented && unlockedUntil <= now;

  const requestAudioUnlock = useCallback(() => {
    setUnlockError(null);
    setUnlockVisible(true);
  }, []);

  const cancelAudioUnlock = useCallback(() => {
    if (unlocking) return;
    setUnlockVisible(false);
    setUnlockError(null);
  }, [unlocking]);

  const confirmAudioUnlock = useCallback(async () => {
    if (!story || !adsConsented || unlocking) return;
    setUnlocking(true);
    setUnlockError(null);
    try {
      const outcome = await showRewarded();
      if (outcome?.kind === 'earned') {
        unlockAudio(story.slug, 7);
        setUnlockVisible(false);
        return;
      }
      if (outcome?.kind === 'user-closed') {
        setUnlockVisible(false);
        return;
      }
      setUnlockError(t('audio.unlockFailed'));
    } finally {
      setUnlocking(false);
    }
  }, [story, adsConsented, unlocking, unlockAudio, t]);

  if (!story) return null;

  const headerTop = Math.max(insets.top, 12);
  const heroHeight = Math.max(296, Math.round(width * 0.8));
  const authorInitial = [...story.author][0] ?? 'S';

  const scrollToReader = () => {
    haptics.tap();
    scrollRef.current?.scrollTo({
      y: Math.max(0, contentTopYRef.current - headerTop - 16),
      animated: true,
    });
  };

  const pageBody = (
    <View style={{ flex: 1, backgroundColor: '#EAF0FA' }}>
      <StoryBackdrop source={story.cover} />

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onScroll={onScroll}
        onScrollEndDrag={onScrollEnd}
        onMomentumScrollEnd={onScrollEnd}
        scrollEventThrottle={48}
        removeClippedSubviews={Platform.OS === 'android'}
        contentContainerStyle={{
          paddingBottom: 148,
        }}>
        {/* Full-bleed Masked Hero Artwork fading into Editorial Title */}
        <View style={{ minHeight: heroHeight, width: '100%', justifyContent: 'flex-end' }}>
          <StoryHeroImage source={story.cover} title={story.title} />

          <View
            style={{
              paddingHorizontal: 22,
              paddingTop: headerTop + 62,
              paddingBottom: 14,
              alignItems: 'center',
            }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                paddingHorizontal: 12,
                paddingVertical: 5,
                borderRadius: 999,
                backgroundColor: 'rgba(255, 255, 255, 0.82)',
                marginBottom: 12,
              }}>
              <Clock size={12} color={colors.cobalt} strokeWidth={2.2} />
              <AppText style={{ fontSize: 11.5, fontWeight: '600', color: colors.ink }}>
                {story.author} · {story.minutes} min read
              </AppText>
            </View>

            <AppText
              variant="title"
              font="display-bold"
              style={{
                fontSize: Math.round(28 * Math.min(1.14, scale)),
                color: colors.ink,
                lineHeight: Math.round(36 * Math.min(1.14, scale)),
                textAlign: 'center',
                letterSpacing: -0.4,
              }}>
              {story.title}
            </AppText>
          </View>
        </View>

        {/* Borderless Frosted Pill Action Bar */}
        <View style={{ paddingHorizontal: 18, marginTop: 6 }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              padding: 5,
              borderRadius: 999,
              backgroundColor: 'rgba(255, 255, 255, 0.78)',
              gap: 5,
            }}>
            <PressableScale
              scaleTo={0.96}
              onPress={scrollToReader}
              style={{
                flex: 1.05,
                minHeight: 42,
                borderRadius: 999,
                backgroundColor: colors.ink,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                paddingHorizontal: 8,
              }}>
              {story.audio ? (
                <Headphones size={15} color="#FFFFFF" strokeWidth={2.2} />
              ) : (
                <BookOpen size={15} color="#FFFFFF" strokeWidth={2.2} />
              )}
              <AppText
                numberOfLines={1}
                style={{
                  fontSize: Math.round(13.5 * Math.min(1.12, scale)),
                  fontWeight: '700',
                  color: '#FFFFFF',
                }}>
                {story.audio ? t('audio.listen') : t('home.read')}
              </AppText>
            </PressableScale>

            <PressableScale
              scaleTo={0.96}
              onPress={() => {
                haptics.selection();
                toggleFavorite(story.slug);
              }}
              style={{
                flex: 1,
                minHeight: 42,
                borderRadius: 999,
                backgroundColor: saved ? colors.accentGlow : 'transparent',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                paddingHorizontal: 8,
              }}>
              <Heart
                size={15}
                color={saved ? colors.accent : colors.ink}
                fill={saved ? colors.accent : 'transparent'}
                strokeWidth={2}
              />
              <AppText
                numberOfLines={1}
                style={{
                  fontSize: Math.round(13.5 * Math.min(1.12, scale)),
                  fontWeight: '600',
                  color: saved ? colors.accent : colors.ink,
                }}>
                {t('tabs.saved')}
              </AppText>
            </PressableScale>

            <View
              style={{
                flex: 1.05,
                minHeight: 42,
                borderRadius: 999,
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: 'rgba(21, 25, 40, 0.05)',
                paddingHorizontal: 4,
              }}>
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel="Decrease text size"
                scaleTo={0.9}
                disabled={!canDecrease}
                onPress={() => {
                  haptics.tap();
                  decreaseTextScale();
                }}
                style={{
                  flex: 1,
                  minHeight: 36,
                  borderRadius: 999,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 2,
                  opacity: canDecrease ? 1 : 0.35,
                }}>
                <Minus size={12.5} color={colors.ink} strokeWidth={2.4} />
                <AppText style={{ fontSize: 12.5, fontWeight: '700', color: colors.ink }}>
                  A
                </AppText>
              </PressableScale>

              <PressableScale
                accessibilityRole="button"
                accessibilityLabel="Increase text size"
                scaleTo={0.9}
                disabled={!canIncrease}
                onPress={() => {
                  haptics.tap();
                  increaseTextScale();
                }}
                style={{
                  flex: 1,
                  minHeight: 36,
                  borderRadius: 999,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 2,
                  opacity: canIncrease ? 1 : 0.35,
                }}>
                <Plus size={12.5} color={colors.ink} strokeWidth={2.4} />
                <AppText style={{ fontSize: 14, fontWeight: '700', color: colors.ink }}>
                  A
                </AppText>
              </PressableScale>
            </View>
          </View>
        </View>

        {/* Audio Player + Clean Pure White Borderless Reader Sheet */}
        <View
          onLayout={(e) => {
            contentTopYRef.current = e.nativeEvent.layout.y;
          }}
          style={{ paddingHorizontal: 18, marginTop: 18 }}>
          {readerReady && story.audio ? (
            <View style={{ marginBottom: 16 }}>
              <StoryAudioPlayer
                source={story.audio.source}
                locked={audioLocked}
                onRequestUnlock={requestAudioUnlock}
              />
            </View>
          ) : story.audio ? (
            <View
              style={{
                height: 132,
                borderRadius: 26,
                backgroundColor: 'rgba(255, 255, 255, 0.72)',
                marginBottom: 16,
              }}
            />
          ) : null}

          <View
            style={{
              borderRadius: 30,
              backgroundColor: '#FFFFFF',
              paddingHorizontal: 20,
              paddingTop: 22,
              paddingBottom: 14,
            }}>
            {/* Author & Lead Summary Block */}
            <View
              style={{
                borderRadius: 22,
                backgroundColor: '#F5F2FB',
                paddingHorizontal: 18,
                paddingVertical: 16,
                marginBottom: 22,
                alignItems: 'center',
              }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <View
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    backgroundColor: colors.accentGlow,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  <AppText style={{ fontSize: 12, fontWeight: '700', color: colors.accent }}>
                    {authorInitial}
                  </AppText>
                </View>
                <AppText style={{ fontSize: Math.round(12.5 * scale), fontWeight: '600', color: colors.cobalt }}>
                  {story.author}
                </AppText>
              </View>
              {story.summary ? (
                <AppText
                  style={{
                    fontSize: Math.round(14.5 * scale),
                    fontStyle: 'italic',
                    color: colors.inkSoft,
                    lineHeight: Math.round(23 * scale),
                    textAlign: 'center',
                  }}>
                  “{story.summary}”
                </AppText>
              ) : null}
            </View>

            {readerReady ? (
              <StoryReaderChapters
                chapters={story.chapters}
                chapterOffsets={chapterOffsets}
                adAfterIndexes={adAfterIndexes}
                scale={scale}
              />
            ) : (
              <View style={{ gap: 14, paddingBottom: 24 }}>
                <View style={{ height: 16, borderRadius: 8, backgroundColor: '#EDF1FA', width: '92%' }} />
                <View style={{ height: 16, borderRadius: 8, backgroundColor: '#EDF1FA', width: '100%' }} />
                <View style={{ height: 16, borderRadius: 8, backgroundColor: '#EDF1FA', width: '78%' }} />
              </View>
            )}
          </View>

          {readerReady ? (
            <View style={{ marginTop: 22, gap: 14 }}>
              <View style={{ alignItems: 'center' }}>
                <View
                  style={{
                    paddingHorizontal: 18,
                    paddingVertical: 8,
                    borderRadius: 999,
                    backgroundColor: 'rgba(255, 255, 255, 0.78)',
                  }}>
                  <AppText style={{ fontSize: Math.round(12 * scale), fontWeight: '600', color: colors.muted }}>
                    ✦ Story complete ✦
                  </AppText>
                </View>
              </View>

              {nextStory ? (
                <PressableScale
                  scaleTo={0.98}
                  onPress={() => {
                    haptics.selection();
                    router.replace({
                      pathname: '/story/[slug]',
                      params: { slug: nextStory.slug },
                    });
                  }}
                  style={{
                    borderRadius: 24,
                    backgroundColor: 'rgba(255, 255, 255, 0.88)',
                    padding: 12,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                  }}>
                  <Image
                    source={nextStory.cardCover as any}
                    style={{ width: 84, height: 52, borderRadius: 14 }}
                    contentFit="cover"
                  />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <AppText
                      variant="caption"
                      font="sans-semibold"
                      style={{ fontSize: 10.5, color: colors.accent, textTransform: 'uppercase' }}>
                      {t('story.nextStory')}
                    </AppText>
                    <AppText
                      numberOfLines={1}
                      font="sans-semibold"
                      style={{ fontSize: 14.5, color: colors.ink, marginTop: 2 }}>
                      {nextStory.title}
                    </AppText>
                  </View>
                  <View
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 17,
                      backgroundColor: colors.ink,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <ArrowRight size={15} color="#FFFFFF" />
                  </View>
                </PressableScale>
              ) : null}
            </View>
          ) : null}
        </View>
      </ScrollView>

      {/* Floating Top Navigation Row (Back + Progress Pill) */}
      <View
        pointerEvents="box-none"
        style={{
          position: 'absolute',
          top: headerTop,
          left: 16,
          right: 16,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 30,
        }}>
        <PressableScale
          scaleTo={0.9}
          onPress={close}
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}>
          <GlassSurface
            liveBlur
            borderRadius={20}
            intensity={64}
            tintOpacity={0.78}
            interactive
            style={{ width: 40, height: 40 }}
            contentStyle={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <ChevronLeft size={21} color={colors.ink} strokeWidth={2.2} />
          </GlassSurface>
        </PressableScale>

        <GlassSurface
          liveBlur
          borderRadius={20}
          intensity={64}
          tintOpacity={0.78}
          contentStyle={{
            paddingHorizontal: 13,
            height: 36,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <AppText variant="numeric" font="sans-semibold" style={{ color: colors.ink, fontSize: 12 }}>
            {progressPercent}%
          </AppText>
        </GlassSurface>
      </View>

      {/* Borderless Bottom Ad Dock */}
      {readerReady ? (
        <View
          pointerEvents="box-none"
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            paddingTop: 8,
            paddingBottom: Math.max(insets.bottom, 4),
            backgroundColor: 'rgba(241, 245, 253, 0.92)',
            alignItems: 'center',
            zIndex: 40,
          }}>
          <AdSlot variant="dock" />
        </View>
      ) : null}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#EAF0FA' }}>
      {Platform.OS === 'android' ? (
        <BlurTargetView ref={storyStageRef} style={{ flex: 1 }}>
          {pageBody}
        </BlurTargetView>
      ) : (
        pageBody
      )}

      {unlockVisible && (
        <ConfirmSheet
          visible={unlockVisible}
          title={t('audio.unlockTitle')}
          message={t('audio.unlockBody')}
          confirmLabel={t('audio.unlockConfirm')}
          cancelLabel={t('audio.unlockCancel')}
          busy={unlocking}
          error={unlockError}
          blurTarget={storyStageRef}
          onCancel={cancelAudioUnlock}
          onConfirm={confirmAudioUnlock}
        />
      )}
    </View>
  );
}
