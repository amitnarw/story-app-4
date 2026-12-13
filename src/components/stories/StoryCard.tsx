import { memo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Headphones, Heart } from 'lucide-react-native';
import Transition from 'react-native-screen-transitions';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import type { Story } from '@/content';
import { useI18n } from '@/i18n';
import { useIsFavorite, useLibrary, useReadingProgress } from '@/store/library';
import { useTheme } from '@/theme/ThemeProvider';

type StoryCardProps = {
  story: Story;
  index?: number;
  boundPrefix?: string;
  variant?: 'feed' | 'grid';
};

export const StoryCard = memo(function StoryCard({
  story,
  boundPrefix = 'home',
  variant = 'feed',
}: StoryCardProps) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const saved = useIsFavorite(story.slug);
  const progress = useReadingProgress(story.slug);
  const toggleFavorite = useLibrary((state) => state.toggleFavorite);

  const boundId = `${boundPrefix}-${story.slug}`;
  const isGrid = variant === 'grid';
  const lastPressAtRef = useRef(0);
  const pct = Math.round(progress * 100);

  const openStory = () => {
    const now = Date.now();
    if (now - lastPressAtRef.current < 450) return;
    lastPressAtRef.current = now;
    router.push({
      pathname: '/story/[slug]',
      params: { slug: story.slug, boundId },
    });
  };

  if (isGrid) {
    return (
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={t('story.rowA11y', { title: story.title, author: story.author })}
        scaleTo={0.98}
        onPress={openStory}
        style={{
          width: '100%',
          borderRadius: 22,
          overflow: 'hidden',
          backgroundColor: 'rgba(255, 255, 255, 0.86)',
        }}>
        <Transition.Boundary
          id={boundId}
          style={{
            aspectRatio: 16 / 9,
            overflow: 'hidden',
            backgroundColor: colors.surface2,
          }}>
          <Image
            source={story.cardCover as any}
            style={StyleSheet.absoluteFill as any}
            contentFit="cover"
            cachePolicy="memory-disk"
            recyclingKey={story.slug}
            transition={80}
            alt={story.title}
          />
          {story.audio ? (
            <View
              style={{
                position: 'absolute',
                top: 8,
                right: 8,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderRadius: 999,
                backgroundColor: 'rgba(255, 255, 255, 0.88)',
              }}>
              <Headphones size={10} color={colors.accent} />
              <AppText variant="caption" font="sans-semibold" style={{ fontSize: 10, color: colors.ink }}>
                {t('home.audio')}
              </AppText>
            </View>
          ) : null}
        </Transition.Boundary>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 12,
            paddingVertical: 11,
          }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <AppText
              variant="subtitle"
              font="sans-semibold"
              numberOfLines={2}
              style={{ color: colors.ink, fontSize: 13.5, lineHeight: 18 }}>
              {story.title}
            </AppText>
            <AppText
              variant="caption"
              numberOfLines={1}
              style={{ marginTop: 4, fontSize: 11, color: colors.cobalt, fontWeight: '600' }}>
              {story.minutes} min
            </AppText>
          </View>

          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={saved ? t('saved.removeFavorite') : t('saved.saveStory')}
            accessibilityState={{ selected: saved }}
            scaleTo={0.82}
            haptic="select"
            hitSlop={10}
            onPress={() => toggleFavorite(story.slug)}
            style={{
              width: 30,
              height: 30,
              borderRadius: 15,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: saved ? colors.accentGlow : 'rgba(21, 25, 40, 0.05)',
              marginLeft: 6,
            }}>
            <Heart
              size={14}
              color={saved ? colors.accent : colors.muted}
              fill={saved ? colors.accent : 'transparent'}
              strokeWidth={saved ? 2.1 : 1.8}
            />
          </PressableScale>
        </View>
      </PressableScale>
    );
  }

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={t('story.rowA11y', { title: story.title, author: story.author })}
      scaleTo={0.985}
      onPress={openStory}
      style={{
        width: '100%',
        backgroundColor: 'transparent',
      }}>
      {/* Rounded 16:9 cover artwork */}
      <Transition.Boundary
        id={boundId}
        style={{
          aspectRatio: 16 / 9,
          borderRadius: 24,
          overflow: 'hidden',
          backgroundColor: colors.surface2,
        }}>
        <Image
          source={story.cardCover as any}
          style={StyleSheet.absoluteFill as any}
          contentFit="cover"
          cachePolicy="memory-disk"
          recyclingKey={story.slug}
          transition={80}
          alt={story.title}
        />

        <LinearGradient
          colors={['transparent', 'rgba(18, 22, 36, 0.24)']}
          locations={[0.55, 1]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        {/* Top-left progress pill (when reading started) */}
        {pct > 2 && pct < 98 ? (
          <View
            style={{
              position: 'absolute',
              top: 12,
              left: 12,
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: 999,
              backgroundColor: colors.pillHighlight,
            }}>
            <AppText
              variant="caption"
              font="sans-semibold"
              style={{ fontSize: 10.5, color: colors.pillHighlightInk }}>
              {pct}%
            </AppText>
          </View>
        ) : null}

        {/* Top-right floating Audio pill */}
        {story.audio ? (
          <View
            style={{
              position: 'absolute',
              top: 12,
              right: 12,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 999,
              backgroundColor: 'rgba(255, 255, 255, 0.88)',
            }}>
            <Headphones size={12} color={colors.accent} />
            <AppText
              variant="caption"
              font="sans-semibold"
              style={{ fontSize: 11, color: colors.ink }}>
              {t('home.audio')}
            </AppText>
          </View>
        ) : null}

      </Transition.Boundary>

      {/* Clean Title + Save Row */}
      <View style={{ paddingHorizontal: 6, paddingTop: 12, paddingBottom: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <AppText
            variant="headline"
            font="sans-semibold"
            numberOfLines={2}
            style={{
              flex: 1,
              color: colors.ink,
              fontSize: 17,
              lineHeight: 23,
              letterSpacing: -0.2,
            }}>
            {story.title}
          </AppText>

          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={saved ? t('saved.removeFavorite') : t('saved.saveStory')}
            accessibilityState={{ selected: saved }}
            scaleTo={0.82}
            haptic="select"
            hitSlop={10}
            onPress={() => toggleFavorite(story.slug)}
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: saved ? 'rgba(255, 255, 255, 0.72)' : 'rgba(255, 255, 255, 0.45)',
            }}>
            <Heart
              size={17}
              color={saved ? colors.accent : colors.muted}
              fill={saved ? colors.accent : 'transparent'}
              strokeWidth={saved ? 2.1 : 1.8}
            />
          </PressableScale>
        </View>
      </View>
    </PressableScale>
  );
});
