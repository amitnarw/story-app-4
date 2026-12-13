import { memo } from 'react';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import {
  ChevronRight,
  ShieldCheck,
  Trash2,
  Vibrate,
} from 'lucide-react-native';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Toggle } from '@/components/ui/toggle';
import { APP_NAME } from '@/config/branding';
import { useI18n, type Language } from '@/i18n';
import { LANGUAGES } from '@/i18n/types';
import { haptics } from '@/lib/haptics';
import { useSettings, type ReaderFontSize } from '@/store/settings';
import { useTheme } from '@/theme/ThemeProvider';

function Group({ children }: { children: React.ReactNode }) {
  return (
    <View
      style={{
        marginBottom: 18,
        borderRadius: 24,
        backgroundColor: 'rgba(255, 255, 255, 0.86)',
      }}>
      {children}
    </View>
  );
}

const FONT_SIZES: { value: ReaderFontSize; label: string }[] = [
  { value: 'normal', label: 'Small' },
  { value: 'large', label: 'Medium' },
  { value: 'xlarge', label: 'Large' },
];

export const SettingsScreen = memo(function SettingsScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();

  const hapticsOn = useSettings((state) => state.haptics);
  const language = useSettings((state) => state.language);
  const readerFontSize = useSettings((state) => state.readerFontSize);

  const setHaptics = useSettings((state) => state.setHaptics);
  const setLanguage = useSettings((state) => state.setLanguage);
  const setReaderFontSize = useSettings((state) => state.setReaderFontSize);
  const resetAll = useSettings((state) => state.resetAll);

  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <ScrollView
      style={{ flex: 1 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingTop: Math.max(insets.top, 16) + 12,
        paddingBottom: 150,
        paddingHorizontal: 18,
      }}>
      <AppText
        variant="title"
        font="sans-semibold"
        style={{ fontSize: 28, color: colors.ink, letterSpacing: -0.4 }}>
        {t('settings.title')}
      </AppText>
      <AppText style={{ fontSize: 14, color: colors.muted, marginTop: 4 }}>
        {t('settings.subtitle')}
      </AppText>

      <View style={{ marginTop: 26 }}>
        {/* Language — horizontal 3-pill selector */}
        <AppText style={{ fontSize: 12, fontWeight: '600', color: colors.muted, marginBottom: 8, marginLeft: 4 }}>
          {t('settings.language')}
        </AppText>
        <Group>
          <View style={{ flexDirection: 'row', padding: 6, gap: 6 }}>
            {LANGUAGES.map((item) => {
              const selected = language === item.value;
              return (
                <PressableScale
                  key={item.value}
                  scaleTo={0.96}
                  onPress={() => {
                    haptics.tap();
                    setLanguage(item.value as Language);
                  }}
                  style={{
                    flex: 1,
                    paddingVertical: 11,
                    paddingHorizontal: 6,
                    borderRadius: 18,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: selected ? colors.pillHighlight : 'transparent',
                  }}>
                  <AppText
                    variant="small"
                    font={selected ? 'sans-semibold' : 'sans'}
                    numberOfLines={1}
                    style={{
                      fontSize: 13.5,
                      color: selected ? colors.ink : colors.muted,
                    }}>
                    {item.label}
                  </AppText>
                </PressableScale>
              );
            })}
          </View>
        </Group>

        {/* Text Size / Preferences — horizontal 3-pill selector */}
        <AppText style={{ fontSize: 12, fontWeight: '600', color: colors.muted, marginBottom: 8, marginLeft: 4 }}>
          {t('settings.preferences')}
        </AppText>
        <Group>
          <View style={{ flexDirection: 'row', padding: 6, gap: 6 }}>
            {FONT_SIZES.map((item) => {
              const selected = readerFontSize === item.value;
              return (
                <PressableScale
                  key={item.value}
                  scaleTo={0.96}
                  onPress={() => {
                    haptics.tap();
                    setReaderFontSize(item.value);
                  }}
                  style={{
                    flex: 1,
                    paddingVertical: 11,
                    paddingHorizontal: 6,
                    borderRadius: 18,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: selected ? colors.pillHighlight : 'transparent',
                  }}>
                  <AppText
                    variant="small"
                    font={selected ? 'sans-semibold' : 'sans'}
                    numberOfLines={1}
                    style={{
                      fontSize: 13.5,
                      color: selected ? colors.ink : colors.muted,
                    }}>
                    {item.label}
                  </AppText>
                </PressableScale>
              );
            })}
          </View>
        </Group>

        <Group>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              paddingVertical: 13,
              paddingHorizontal: 14,
            }}>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 13,
                backgroundColor: '#EEF2FA',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Vibrate size={19} color={colors.cobalt} strokeWidth={1.8} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText style={{ fontSize: 14.5, fontWeight: '600', color: colors.ink }}>
                {t('settings.haptics')}
              </AppText>
              <AppText style={{ fontSize: 12, color: colors.muted }}>
                {t('settings.hapticsDesc')}
              </AppText>
            </View>
            <Toggle value={hapticsOn} label={t('settings.haptics')} onValueChange={setHaptics} />
          </View>
        </Group>

        <Group>
          <PressableScale
            scaleTo={0.99}
            onPress={() => router.push('/privacy')}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 14 }}>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 13,
                backgroundColor: '#EEF2FA',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <ShieldCheck size={19} color={colors.cobalt} strokeWidth={1.8} />
            </View>
            <AppText style={{ flex: 1, fontSize: 14.5, fontWeight: '600', color: colors.ink }}>
              {t('settings.privacy')}
            </AppText>
            <ChevronRight size={17} color={colors.muted} />
          </PressableScale>
        </Group>

        <Group>
          <PressableScale
            scaleTo={0.99}
            onPress={() => {
              haptics.tap();
              resetAll();
            }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 14 }}>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 13,
                backgroundColor: colors.accentGlow,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Trash2 size={19} color={colors.accent} strokeWidth={1.8} />
            </View>
            <AppText style={{ flex: 1, fontSize: 14.5, fontWeight: '600', color: colors.accent }}>
              {t('settings.reset')}
            </AppText>
          </PressableScale>
        </Group>
      </View>

      <AppText style={{ fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: 8 }}>
        {APP_NAME} v{version}
      </AppText>
    </ScrollView>
  );
});
