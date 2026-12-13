import { router } from 'expo-router';
import { ChevronLeft, ExternalLink } from 'lucide-react-native';
import { Linking, View } from 'react-native';

import { BulletList, SectionTitle } from '@/components/content/editorial';
import { AppText } from '@/components/ui/app-text';
import { IconButton } from '@/components/ui/icon-button';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Rule } from '@/components/ui/rule';
import { Screen } from '@/components/ui/screen';
import { PRIVACY_POLICY_URL } from '@/config/branding';
import { useI18n } from '@/i18n';
import { layout } from '@/theme/scale';
import { useTheme } from '@/theme/ThemeProvider';

export default function PrivacyScreen() {
  const { t, messages } = useI18n();
  const { colors } = useTheme();

  const goBack = () => {
    router.back();
  };

  const openOnlinePolicy = () => {
    void Linking.openURL(PRIVACY_POLICY_URL).catch(() => {});
  };

  return (
    <Screen
      scroll
      edges={['top', 'bottom']}
      padded
      bottomSpace={40}
      style={{ width: '100%', maxWidth: layout.maxWidth, alignSelf: 'center' }}>
      <View className="flex-row items-center pt-2 pb-4">
        <View className="w-11 items-start">
          <IconButton icon={ChevronLeft} label={t('common.back')} onPress={goBack} />
        </View>
        <View className="flex-1" />
        <View className="w-11" />
      </View>

      <View
        style={{
          marginTop: 8,
          borderRadius: 28,
          backgroundColor: 'rgba(255, 255, 255, 0.88)',
          padding: 22,
        }}>
        <AppText variant="title" className="max-w-[560px]" style={{ color: colors.ink }}>
          {t('privacy.title')}
        </AppText>
        <AppText variant="body" className="mt-4 max-w-[560px]" style={{ color: colors.inkSoft }}>
          {t('privacy.intro')}
        </AppText>

        <Rule className="mt-8" />

        <View>
          <SectionTitle className="mt-6">{t('privacy.deviceTitle')}</SectionTitle>
          <AppText variant="body" className="max-w-[560px]" style={{ color: colors.inkSoft }}>
            {t('privacy.deviceBody')}
          </AppText>
        </View>

        <View>
          <SectionTitle>{t('privacy.adsTitle')}</SectionTitle>
          <AppText variant="body" className="max-w-[560px]" style={{ color: colors.inkSoft }}>
            {t('privacy.adsBody')}
          </AppText>
          <BulletList className="mt-4" items={[...messages.privacy.adsBullets]} />
        </View>

        <View>
          <SectionTitle>{t('privacy.childrenTitle')}</SectionTitle>
          <AppText variant="body" className="max-w-[560px]" style={{ color: colors.inkSoft }}>
            {t('privacy.childrenBody')}
          </AppText>
        </View>

        <View>
          <SectionTitle>{t('privacy.contactTitle')}</SectionTitle>
          <AppText variant="body" className="max-w-[560px]" style={{ color: colors.inkSoft }}>
            {t('privacy.contactBody')}
          </AppText>
          <PressableScale
            accessibilityRole="link"
            accessibilityLabel={t('privacy.viewOnline')}
            scaleTo={0.98}
            onPress={openOnlinePolicy}
            className="mt-4 flex-row items-center gap-2 self-start py-1.5">
            <AppText variant="body" font="sans-semibold" style={{ color: colors.accent }}>
              {t('privacy.viewOnline')}
            </AppText>
            <ExternalLink size={16} color={colors.accent} />
          </PressableScale>
        </View>
      </View>
    </Screen>
  );
}
