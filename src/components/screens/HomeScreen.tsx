import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Platform, View } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BookOpen, Play } from 'lucide-react-native';

import { GuideNativeAdCard } from '@/components/ads/GuideNativeAdCard';
import { StoryCard } from '@/components/stories/StoryCard';
import { AppText } from '@/components/ui/app-text';
import { GlassSurface } from '@/components/ui/glass-surface';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useStories, type Story } from '@/content';
import { useI18n } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { useLibrary } from '@/store/library';
import { useSettings } from '@/store/settings';
import { layout } from '@/theme/scale';
import { useTheme } from '@/theme/ThemeProvider';

type FeedItem =
  | { kind: 'story'; story: Story; key: string }
  | { kind: 'ad'; key: string };

const VIEWABILITY_CONFIG = {
  itemVisiblePercentThreshold: 30,
};

function FeedSeparator() {
  return <View style={{ height: 18 }} />;
}

function shuffleSlugs(slugs: string[], avoidFirst?: string): string[] {
  const arr = [...slugs];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (avoidFirst && arr.length > 1 && arr[0] === avoidFirst) {
    const swapIdx = 1 + Math.floor(Math.random() * (arr.length - 1));
    [arr[0], arr[swapIdx]] = [arr[swapIdx], arr[0]];
  }
  return arr;
}

export const HomeScreen = memo(function HomeScreen({
  onActiveStoryChange,
  extraBottomSpace = 0,
}: {
  onActiveStoryChange?: (story: Story) => void;
  extraBottomSpace?: number;
}) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const adsConsented = useSettings((state) => state.adsConsented);
  const readingProgress = useLibrary((state) => state.readingProgress);
  const stories = useStories();

  const topPadding = Math.max(insets.top, 12) + 8;

  const [extraCycles, setExtraCycles] = useState<string[][]>([]);

  const storyBySlug = useMemo(
    () => new Map(stories.map((story) => [story.slug, story])),
    [stories],
  );

  const continueItem = useMemo(() => {
    const match = stories.find((s) => {
      const p = readingProgress[s.slug] ?? 0;
      return p > 0.02 && p < 0.98;
    });
    return match ? { story: match, progress: readingProgress[match.slug] ?? 0 } : null;
  }, [stories, readingProgress]);

  const feedItems = useMemo<FeedItem[]>(() => {
    const items: FeedItem[] = [];
    const appendCycle = (cycleStories: Story[], cycleIdx: number) => {
      cycleStories.forEach((story, idx) => {
        items.push({ kind: 'story', story, key: `c${cycleIdx}-${story.slug}` });
        if (adsConsented && (idx + 1) % 6 === 0) {
          items.push({ kind: 'ad', key: `c${cycleIdx}-ad-${idx}` });
        }
      });
    };

    appendCycle(stories, 0);
    extraCycles.forEach((slugList, i) => {
      const resolved = slugList
        .map((slug) => storyBySlug.get(slug))
        .filter((s): s is Story => Boolean(s));
      appendCycle(resolved, i + 1);
    });

    return items;
  }, [stories, extraCycles, storyBySlug, adsConsented]);

  const appendRandomCycle = useCallback(() => {
    if (stories.length === 0) return;
    setExtraCycles((prev) => {
      const lastCycle = prev[prev.length - 1];
      const lastSlug =
        lastCycle && lastCycle.length > 0
          ? lastCycle[lastCycle.length - 1]
          : stories[stories.length - 1]?.slug;
      const next = shuffleSlugs(
        stories.map((s) => s.slug),
        lastSlug,
      );
      return [...prev, next];
    });
  }, [stories]);

  const onActiveStoryRef = useRef(onActiveStoryChange);
  useEffect(() => {
    onActiveStoryRef.current = onActiveStoryChange;
  }, [onActiveStoryChange]);

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: { item?: FeedItem }[] }) => {
      const firstStoryItem = viewableItems.find(
        (entry): entry is { item: Extract<FeedItem, { kind: 'story' }> } =>
          entry.item?.kind === 'story',
      );
      if (firstStoryItem) {
        onActiveStoryRef.current?.(firstStoryItem.item.story);
      }
    },
    [],
  );

  const renderItem = useCallback(
    ({ item, index }: { item: FeedItem; index: number }) =>
      item.kind === 'ad' ? (
        <GuideNativeAdCard index={index} />
      ) : (
        <StoryCard
          story={item.story}
          index={index}
          boundPrefix={item.key.split('-')[0]}
          variant="feed"
        />
      ),
    [],
  );

  const listHeader = continueItem ? (
    <View style={{ marginBottom: 16 }}>
      <PressableScale
        scaleTo={0.98}
        onPress={() => {
          haptics.selection();
          router.push({
            pathname: '/story/[slug]',
            params: {
              slug: continueItem.story.slug,
              boundId: `home-continue-${continueItem.story.slug}`,
            },
          });
        }}
        style={{
          borderRadius: 22,
          backgroundColor: 'rgba(255, 255, 255, 0.86)',
          padding: 10,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
        }}>
        <Image
          source={continueItem.story.cardCover as any}
          style={{ width: 72, height: 46, borderRadius: 12 }}
          contentFit="cover"
        />
        <View style={{ flex: 1, minWidth: 0 }}>
          <AppText
            variant="caption"
            font="sans-semibold"
            style={{ fontSize: 10.5, color: colors.accent, textTransform: 'uppercase' }}>
            {t('home.continueReading')} · {Math.round(continueItem.progress * 100)}%
          </AppText>
          <AppText
            numberOfLines={1}
            font="sans-semibold"
            style={{ fontSize: 14, color: colors.ink, marginTop: 2 }}>
            {continueItem.story.title}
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
          <Play size={14} color="#FFFFFF" fill="#FFFFFF" style={{ marginLeft: 1 }} />
        </View>
      </PressableScale>
    </View>
  ) : null;

  const listEmpty = (
    <View style={{ alignItems: 'center', paddingHorizontal: 28, paddingTop: 72 }}>
      <GlassSurface
        borderRadius={32}
        tintOpacity={0.84}
        style={{ width: 64, height: 64 }}
        contentStyle={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <BookOpen size={26} color={colors.muted} strokeWidth={1.6} />
      </GlassSurface>
      <AppText
        variant="subtitle"
        font="sans-semibold"
        className="text-[17px] leading-[22px]"
        style={{ textAlign: 'center', marginTop: 16, color: colors.ink }}>
        {t('home.emptyTitle')}
      </AppText>
      <AppText
        variant="body"
        tone="muted"
        style={{ textAlign: 'center', marginTop: 6, maxWidth: 280, lineHeight: 20 }}>
        {t('home.emptyBody')}
      </AppText>
    </View>
  );

  return (
    <FlatList<FeedItem>
      data={feedItems}
      keyExtractor={(item) => item.key}
      renderItem={renderItem}
      ListHeaderComponent={listHeader ?? undefined}
      ItemSeparatorComponent={FeedSeparator}
      ListEmptyComponent={listEmpty}
      onEndReached={appendRandomCycle}
      onEndReachedThreshold={0.45}
      onViewableItemsChanged={onViewableItemsChanged as never}
      viewabilityConfig={VIEWABILITY_CONFIG}
      style={{ flex: 1 }}
      contentContainerStyle={{
        paddingHorizontal: 18,
        paddingTop: topPadding,
        paddingBottom: layout.tabBarSpace + 30 + extraBottomSpace,
      }}
      showsVerticalScrollIndicator={false}
      removeClippedSubviews={Platform.OS === 'android'}
      initialNumToRender={4}
      maxToRenderPerBatch={4}
      updateCellsBatchingPeriod={40}
      windowSize={5}
    />
  );
});
