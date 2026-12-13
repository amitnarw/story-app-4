import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { BookOpen, Headphones, Sparkles } from 'lucide-react-native';

import { AmbientBackdrop } from '@/components/ui/ambient-backdrop';
import { AppText } from '@/components/ui/app-text';
import { GlassSurface } from '@/components/ui/glass-surface';
import { PressableScale } from '@/components/ui/pressable-scale';
import { APP_NAME } from '@/config/branding';
import { useStories } from '@/content';
import { useI18n, type Language } from '@/i18n';
import { LANGUAGES } from '@/i18n/types';
import { haptics } from '@/lib/haptics';
import { useSettings } from '@/store/settings';
import { useTheme } from '@/theme/ThemeProvider';

export default function GetInScreen() {
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const enter = useSettings((state) => state.enter);
  const language = useSettings((state) => state.language);
  const setLanguage = useSettings((state) => state.setLanguage);
  const { t } = useI18n();
  const stories = useStories();

  const heroStory = stories[0];
  const noteStory = stories[5] ?? stories[1] ?? stories[0];

  const photoW = Math.min(186, Math.round(width * 0.44));
  const photoH = Math.round(photoW * 1.24);
  const quoteW = Math.min(182, Math.round(width * 0.43));

  const start = () => {
    haptics.tap();
    enter();
    router.replace('/home');
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#DCE6F5' }}>
      <AmbientBackdrop />

      <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, justifyContent: 'space-between' }}>
        {/* Top Airy Header (inspired by Screen 3 pastel glass aesthetic) */}
        <View style={{ paddingHorizontal: 24, paddingTop: 14, alignItems: 'center' }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingHorizontal: 13,
              paddingVertical: 6,
              borderRadius: 999,
              backgroundColor: 'rgba(255, 255, 255, 0.72)',
            }}>
            <Sparkles size={13} color={colors.accent} />
            <AppText
              variant="caption"
              font="sans-semibold"
              style={{ fontSize: 11.5, color: colors.ink }}>
              {t('onboarding.eyebrow')}
            </AppText>
          </View>

          <AppText
            variant="display"
            font="display-bold"
            style={{
              fontSize: 32,
              color: '#FFFFFF',
              textAlign: 'center',
              marginTop: 14,
              lineHeight: 38,
              letterSpacing: -0.5,
            }}>
            {APP_NAME}
          </AppText>
        </View>

        {/* Layered Tilted Editorial Collage (inspired by Screen 3 floating cards) */}
        <View
          style={{
            height: Math.max(255, photoH + 64),
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            paddingHorizontal: 18,
          }}>
          {/* Back-left tilted frosted quote card */}
          {noteStory ? (
            <View
              style={{
                position: 'absolute',
                left: 22,
                top: 10,
                width: quoteW,
                transform: [{ rotate: '-5deg' }],
                borderRadius: 22,
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                padding: 14,
              }}>
              <AppText
                font="sans-semibold"
                numberOfLines={2}
                style={{ fontSize: 13.5, color: colors.cobalt, lineHeight: 18 }}>
                {noteStory.title}
              </AppText>
              <AppText
                numberOfLines={4}
                style={{ fontSize: 11.5, color: colors.muted, marginTop: 6, lineHeight: 16 }}>
                {noteStory.summary}
              </AppText>
            </View>
          ) : null}

          {/* Center-right tilted photo story card */}
          {heroStory ? (
            <View
              style={{
                position: 'absolute',
                right: 20,
                top: 28,
                width: photoW,
                height: photoH,
                transform: [{ rotate: '4deg' }],
                borderRadius: 24,
                overflow: 'hidden',
                backgroundColor: colors.surface2,
              }}>
              <Image
                source={heroStory.cover as any}
                style={StyleSheet.absoluteFill as any}
                contentFit="cover"
              />
              <LinearGradient
                colors={['rgba(0,0,0,0.05)', 'transparent', 'rgba(18, 22, 36, 0.85)']}
                locations={[0, 0.4, 1]}
                style={StyleSheet.absoluteFill}
              />
              <View
                style={{
                  position: 'absolute',
                  top: 10,
                  left: 10,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 999,
                  backgroundColor: 'rgba(255, 255, 255, 0.88)',
                }}>
                <Headphones size={10} color={colors.accent} />
                <AppText style={{ fontSize: 10, fontWeight: '700', color: colors.ink }}>
                  {heroStory.minutes} min
                </AppText>
              </View>
              <View style={{ position: 'absolute', left: 12, right: 12, bottom: 12 }}>
                <AppText
                  numberOfLines={2}
                  style={{ fontSize: 14, fontWeight: '700', color: '#FFFFFF', lineHeight: 18 }}>
                  {heroStory.title}
                </AppText>
              </View>
            </View>
          ) : null}

          {/* Bottom-left frosted badge card */}
          <GlassSurface
            borderRadius={20}
            tintOpacity={0.86}
            style={{
              position: 'absolute',
              left: 28,
              bottom: 6,
              paddingHorizontal: 16,
              paddingVertical: 12,
            }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 12,
                  backgroundColor: colors.pillHighlight,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <BookOpen size={17} color={colors.ink} />
              </View>
              <View>
                <AppText font="sans-semibold" style={{ fontSize: 16, color: colors.ink }}>
                  {stories.length} Stories
                </AppText>
                <AppText style={{ fontSize: 11.5, color: colors.muted }}>
                  Read & Listen Audio
                </AppText>
              </View>
            </View>
          </GlassSurface>
        </View>

        {/* Bottom Language Switcher & Crisp CTA */}
        <View style={{ paddingHorizontal: 26, paddingBottom: 20, alignItems: 'center' }}>
          <AppText
            style={{
              fontSize: 15,
              color: colors.inkSoft,
              textAlign: 'center',
              lineHeight: 22,
              maxWidth: 300,
              fontWeight: '500',
            }}>
            {t('onboarding.tagline')}
          </AppText>

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              marginTop: 18,
              padding: 5,
              borderRadius: 999,
              backgroundColor: 'rgba(255, 255, 255, 0.72)',
            }}>
            {LANGUAGES.map((item) => {
              const active = language === item.value;
              return (
                <PressableScale
                  key={item.value}
                  scaleTo={0.95}
                  onPress={() => {
                    haptics.tap();
                    setLanguage(item.value as Language);
                  }}
                  style={{
                    paddingHorizontal: 15,
                    paddingVertical: 8,
                    borderRadius: 999,
                    backgroundColor: active ? colors.pillHighlight : 'transparent',
                  }}>
                  <AppText
                    style={{
                      fontSize: 13,
                      fontWeight: active ? '700' : '500',
                      color: active ? colors.ink : colors.muted,
                    }}>
                    {item.label}
                  </AppText>
                </PressableScale>
              );
            })}
          </View>

          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={t('onboarding.getStarted')}
            scaleTo={0.97}
            onPress={start}
            style={{
              marginTop: 20,
              minWidth: 224,
              height: 54,
              paddingHorizontal: 34,
              borderRadius: 999,
              backgroundColor: colors.ink,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <AppText style={{ fontSize: 15.5, fontWeight: '700', color: '#FFFFFF' }}>
              {t('onboarding.getStarted')}
            </AppText>
          </PressableScale>

          <AppText
            style={{
              fontSize: 11.5,
              color: colors.muted,
              textAlign: 'center',
              marginTop: 14,
            }}>
            {t('onboarding.caption')}
          </AppText>
        </View>
      </SafeAreaView>
    </View>
  );
}
