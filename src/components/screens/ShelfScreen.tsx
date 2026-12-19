import { memo, useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { Heart, Play } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Transition from 'react-native-screen-transitions';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useStories } from '@/content';
import { useI18n } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { useLibrary } from '@/store/library';
import { useTheme } from '@/theme/ThemeProvider';

export const ShelfScreen = memo(function ShelfScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const allStories = useStories();
  const insets = useSafeAreaInsets();

  const favorites = useLibrary((state) => state.favorites);
  const readingProgress = useLibrary((state) => state.readingProgress);

  const inProgress = useMemo(() => {
    return allStories
      .map((s) => ({ story: s, progress: readingProgress[s.slug] ?? 0 }))
      .filter((item) => item.progress > 0 && item.progress < 0.98);
  }, [allStories, readingProgress]);

  const savedStories = useMemo(() => {
    return allStories.filter((s) => favorites.includes(s.slug));
  }, [allStories, favorites]);

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{
        paddingTop: Math.max(insets.top, 16) + 12,
        paddingBottom: 200,
        paddingHorizontal: 18,
      }}
      showsVerticalScrollIndicator={false}>
      <AppText
        variant="title"
        font="sans-semibold"
        style={{ fontSize: 29, color: colors.ink, letterSpacing: -0.5 }}>
        {t('saved.title')}
      </AppText>
      <AppText style={{ fontSize: 14, color: colors.muted, marginTop: 4 }}>
        {t('saved.subtitle')}
      </AppText>

      {inProgress.length > 0 && (
        <View style={{ marginTop: 26, marginBottom: 26 }}>
          <AppText style={{ fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 12 }}>
            {t('home.continueReading')}
          </AppText>

          {inProgress.map(({ story, progress }) => {
            const pct = Math.round(progress * 100);
            const boundId = `shelf-progress-${story.slug}`;
            return (
              <PressableScale
                key={story.slug}
                scaleTo={0.98}
                onPress={() => {
                  haptics.selection();
                  router.push({ pathname: '/story/[slug]', params: { slug: story.slug, boundId } });
                }}
                style={{
                  marginBottom: 12,
                  borderRadius: 24,
                  backgroundColor: 'rgba(255, 255, 255, 0.86)',
                  padding: 12,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                }}>
                <Transition.Boundary
                  id={boundId}
                  style={{ width: 96, height: 54, borderRadius: 14, overflow: 'hidden' }}>
                  <Image
                    source={story.cardCover as any}
                    style={{ width: 96, height: 54 }}
                    contentFit="cover"
                  />
                </Transition.Boundary>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <AppText
                    numberOfLines={2}
                    style={{ fontSize: 15, fontWeight: '600', color: colors.ink, marginBottom: 8 }}>
                    {story.title}
                  </AppText>
                  <View
                    style={{
                      height: 4,
                      borderRadius: 2,
                      backgroundColor: 'rgba(21, 25, 40, 0.09)',
                      overflow: 'hidden',
                    }}>
                    <View style={{ height: '100%', width: `${pct}%`, backgroundColor: colors.accent }} />
                  </View>
                  <AppText style={{ fontSize: 11.5, color: colors.muted, marginTop: 5 }}>
                    {pct}% read
                  </AppText>
                </View>
                <View
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 19,
                    backgroundColor: colors.ink,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  <Play size={15} color="#FFFFFF" fill="#FFFFFF" style={{ marginLeft: 1 }} />
                </View>
              </PressableScale>
            );
          })}
        </View>
      )}

      <View style={{ marginTop: inProgress.length > 0 ? 0 : 24 }}>
        <AppText style={{ fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 12 }}>
          {t('tabs.saved')} ({savedStories.length})
        </AppText>

        {savedStories.length === 0 ? (
          <View
            style={{
              borderRadius: 26,
              backgroundColor: 'rgba(255, 255, 255, 0.84)',
              padding: 30,
              alignItems: 'center',
            }}>
            <View
              style={{
                width: 54,
                height: 54,
                borderRadius: 18,
                backgroundColor: colors.accentGlow,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Heart size={24} color={colors.accent} />
            </View>
            <AppText style={{ fontSize: 16.5, fontWeight: '600', color: colors.ink, marginTop: 14 }}>
              {t('saved.emptyTitle')}
            </AppText>
            <AppText
              style={{ fontSize: 13.5, color: colors.muted, textAlign: 'center', marginTop: 6, lineHeight: 20 }}>
              {t('saved.emptyBody')}
            </AppText>
          </View>
        ) : (
          savedStories.map((story) => {
            const boundId = `shelf-saved-${story.slug}`;
            return (
              <PressableScale
                key={story.slug}
                scaleTo={0.98}
                onPress={() => {
                  haptics.selection();
                  router.push({ pathname: '/story/[slug]', params: { slug: story.slug, boundId } });
                }}
                style={{
                  marginBottom: 12,
                  borderRadius: 24,
                  backgroundColor: 'rgba(255, 255, 255, 0.86)',
                  padding: 12,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                }}>
                <Transition.Boundary
                  id={boundId}
                  style={{ width: 96, height: 54, borderRadius: 14, overflow: 'hidden' }}>
                  <Image
                    source={story.cardCover as any}
                    style={{ width: 96, height: 54 }}
                    contentFit="cover"
                  />
                </Transition.Boundary>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <AppText
                    numberOfLines={2}
                    style={{ fontSize: 15, fontWeight: '600', color: colors.ink, marginBottom: 4 }}>
                    {story.title}
                  </AppText>
                  <AppText numberOfLines={1} style={{ fontSize: 12.5, color: colors.muted, marginBottom: 4 }}>
                    {story.summary}
                  </AppText>
                  <AppText style={{ fontSize: 11.5, color: colors.cobalt, fontWeight: '600' }}>
                    {story.minutes} min {story.audio ? '· Audio' : ''}
                  </AppText>
                </View>
              </PressableScale>
            );
          })
        )}
      </View>
    </ScrollView>
  );
});
