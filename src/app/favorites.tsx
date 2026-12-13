import { router } from 'expo-router';
import { ChevronLeft, Heart } from 'lucide-react-native';
import { FlatList, View } from 'react-native';

import { AdSlot } from '@/components/ads/AdSlot';
import { StoryCard } from '@/components/stories/StoryCard';
import { AppText } from '@/components/ui/app-text';
import { GlassSurface } from '@/components/ui/glass-surface';
import { IconButton } from '@/components/ui/icon-button';
import { Screen } from '@/components/ui/screen';
import { useStories, type Story } from '@/content';
import { useI18n } from '@/i18n';
import { useLibrary } from '@/store/library';
import { useTheme } from '@/theme/ThemeProvider';

export default function FavoritesScreen() {
  const { colors } = useTheme();
  const favorites = useLibrary((state) => state.favorites);
  const { t } = useI18n();
  const allStories = useStories();

  const savedStories = favorites
    .map((slug) => allStories.find((s) => s.slug === slug))
    .filter((story): story is Story => Boolean(story));

  return (
    <Screen edges={['top', 'bottom']} className="flex-1">
      <View className="px-5 pb-3 pt-2">
        <View className="flex-row items-center gap-3">
          <IconButton
            icon={ChevronLeft}
            label={t('common.back')}
            onPress={() => {
              if (router.canGoBack()) router.back();
              else router.replace('/home');
            }}
          />
          <View className="flex-1">
            <AppText variant="title" style={{ color: colors.ink }}>
              {t('saved.title')}
            </AppText>
          </View>
        </View>

        <AppText variant="subtitle" tone="muted" className="mt-2 text-[14px]">
          {t('saved.subtitle')}
        </AppText>
      </View>

      {savedStories.length === 0 ? (
        <View
          style={{
            flex: 1,
            width: '100%',
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 28,
            paddingBottom: 80,
          }}>
          <GlassSurface
            borderRadius={32}
            tintOpacity={0.86}
            style={{ width: 64, height: 64, marginBottom: 16 }}
            contentStyle={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Heart size={26} color={colors.accent} strokeWidth={1.7} />
          </GlassSurface>
          <AppText variant="headline" style={{ textAlign: 'center', color: colors.ink }}>
            {t('saved.emptyTitle')}
          </AppText>
          <AppText
            variant="body"
            tone="muted"
            style={{ textAlign: 'center', marginTop: 8, maxWidth: 280 }}>
            {t('saved.emptyBody')}
          </AppText>
        </View>
      ) : (
        <FlatList
          key="saved-stories-list"
          numColumns={2}
          columnWrapperStyle={{ gap: 12 }}
          data={savedStories}
          keyExtractor={(item) => item.slug}
          renderItem={({ item, index }) => (
            <View style={{ flex: 1 }}>
              <StoryCard story={item} index={index} boundPrefix="fav" variant="grid" />
            </View>
          )}
          contentContainerStyle={{
            paddingHorizontal: 18,
            paddingTop: 12,
            paddingBottom: 50,
            gap: 14,
          }}
          showsVerticalScrollIndicator={false}
        />
      )}

      <View className="items-center pb-2 pt-1 bg-transparent">
        <AdSlot variant="dock" />
      </View>
    </Screen>
  );
}
