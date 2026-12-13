import { useEffect, useRef } from 'react';
import { Image, Platform, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  NativeAdView,
  NativeAsset,
  NativeAssetType,
  NativeMediaView,
  TestIds,
  useNativeAd,
} from 'react-native-google-mobile-ads';

import { adConfig } from '@/ads/config';
import { AppText } from '@/components/ui/app-text';
import { useI18n } from '@/i18n';
import { useSettings } from '@/store/settings';
import { useTheme } from '@/theme/ThemeProvider';

type GuideNativeAdCardProps = {
  index: number;
};

export function GuideNativeAdCard({ index }: GuideNativeAdCardProps) {
  const adsConsented = useSettings((state) => state.adsConsented);
  const { colors } = useTheme();
  const { t } = useI18n();

  const adUnitId = adConfig.testMode ? TestIds.NATIVE : adConfig.zones.native || null;

  const { status, nativeAd, retry } = useNativeAd({
    adUnitId: adsConsented && Platform.OS !== 'web' ? adUnitId : null,
  });

  const retriesRef = useRef(0);
  useEffect(() => {
    if ((status === 'no-fill' || status === 'error') && adsConsented && retriesRef.current < 1) {
      retriesRef.current += 1;
      const timer = setTimeout(() => retry(), 15000);
      return () => clearTimeout(timer);
    }
  }, [status, retry, adsConsented]);

  if (Platform.OS === 'web' || !adsConsented || status !== 'loaded' || !nativeAd) {
    return null;
  }

  return (
    <View
      style={{
        width: '100%',
        borderRadius: 24,
        overflow: 'hidden',
        backgroundColor: 'rgba(255, 255, 255, 0.88)',
      }}>
      <View
        style={{
          width: '100%',
          overflow: 'hidden',
          aspectRatio: Math.min(Math.max(nativeAd.mediaContent?.aspectRatio ?? 16 / 9, 1.2), 1.9),
        }}>
        <NativeAdView nativeAd={nativeAd} style={{ flex: 1 }}>
          <View style={{ flex: 1 }}>
            <NativeMediaView
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: colors.surface2,
              }}
              resizeMode="cover"
            />
            <LinearGradient
              colors={['transparent', 'rgba(18, 22, 36, 0.78)']}
              locations={[0.35, 1]}
              style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
              pointerEvents="none"
            />

            <View className="absolute inset-x-0 bottom-0 px-5 pb-5" style={{ paddingTop: 48 }}>
              <View className="flex-row items-center gap-1 mb-1">
                <View
                  className="flex-row items-center gap-1 px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: 'rgba(255,255,255,0.88)' }}>
                  <AppText
                    variant="caption"
                    font="sans-semibold"
                    className="text-[9px] uppercase"
                    style={{ color: colors.ink }}>
                    {t('ads.label')}
                  </AppText>
                </View>
              </View>

              <NativeAsset assetType={NativeAssetType.HEADLINE}>
                <AppText
                  variant="headline"
                  tone="ink"
                  numberOfLines={2}
                  style={{ color: '#FFFFFF' }}
                  className="text-[19px] leading-tight mb-1">
                  {nativeAd.headline ?? t('ads.discoverTeaser')}
                </AppText>
              </NativeAsset>

              {nativeAd.body ? (
                <NativeAsset assetType={NativeAssetType.BODY}>
                  <AppText
                    variant="caption"
                    numberOfLines={2}
                    style={{ color: 'rgba(255,255,255,0.88)' }}
                    className="mt-0.5 text-[12.5px]">
                    {nativeAd.body}
                  </AppText>
                </NativeAsset>
              ) : null}

              {nativeAd.callToAction ? (
                <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
                  <View
                    className="mt-2.5 self-start rounded-pill px-3.5 py-1.5"
                    style={{ backgroundColor: '#FFFFFF' }}>
                    <AppText
                      variant="caption"
                      font="sans-semibold"
                      style={{ color: colors.ink }}
                      className="text-[12px]">
                      {nativeAd.callToAction}
                    </AppText>
                  </View>
                </NativeAsset>
              ) : null}
            </View>

            {nativeAd.icon?.url ? (
              <View className="absolute left-3.5 top-3.5 flex-row items-center gap-2">
                <NativeAsset assetType={NativeAssetType.ICON}>
                  <Image
                    source={{ uri: nativeAd.icon.url }}
                    style={{ width: 28, height: 28, borderRadius: 14 }}
                  />
                </NativeAsset>
                {nativeAd.advertiser && (
                  <AppText
                    variant="caption"
                    font="sans-semibold"
                    style={{
                      color: colors.ink,
                      backgroundColor: 'rgba(255,255,255,0.86)',
                      paddingHorizontal: 8,
                      paddingVertical: 2,
                      borderRadius: 999,
                    }}>
                    {nativeAd.advertiser}
                  </AppText>
                )}
              </View>
            ) : null}
          </View>
        </NativeAdView>
      </View>
    </View>
  );
}
