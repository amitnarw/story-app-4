import { View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';

type NativeAdMobCardProps = {
  index: number;
};

export function NativeAdMobCard({ index }: NativeAdMobCardProps) {
  const { colors } = useTheme();
  const { t } = useI18n();

  return (
    <View
      className="flex-row items-center gap-4 py-4 rounded-card bg-surface p-4"
      style={{ aspectRatio: 1 }}
    >
      <View
        className="h-24 w-24 rounded-card overflow-hidden"
        style={{ backgroundColor: colors.surface2 }}
      />
      <View className="flex-1">
        <AppText variant="caption" tone="muted" className="text-[11px]">
          {t('ads.label')}
        </AppText>
        <AppText variant="subtitle" tone="ink" numberOfLines={2} className="text-[15px]">
          {t('ads.discoverTeaser')}
        </AppText>
      </View>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={t('ads.label')}
        scaleTo={0.96}
        className="p-2"
      >
        <View className="h-8 w-8 rounded-full" style={{ backgroundColor: colors.control }} />
      </PressableScale>
    </View>
  );
}
