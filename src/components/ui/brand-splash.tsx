import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { AmbientBackdrop } from './ambient-backdrop';
import { AppText } from './app-text';
import { GlassSurface } from './glass-surface';
import { APP_NAME } from '@/config/branding';
import { useTheme } from '@/theme/ThemeProvider';

const HOLD = 1200;
const FADE_OUT = 320;

const brandLogo = require('../../../assets/brand/app-logo.png');

type BrandSplashProps = {
  onFinish: () => void;
};

export function BrandSplash({ onFinish }: BrandSplashProps) {
  const { colors } = useTheme();
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withDelay(HOLD, withTiming(0, { duration: FADE_OUT }));
    const timer = setTimeout(onFinish, HOLD + FADE_OUT);
    return () => clearTimeout(timer);
  }, [opacity, onFinish]);

  const fadeStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: '#DCE6F5', zIndex: 1000 },
        fadeStyle,
      ]}
      pointerEvents="auto">
      <AmbientBackdrop />
      <View className="flex-1 items-center justify-center px-6">
        <GlassSurface
          borderRadius={36}
          intensity={50}
          tintOpacity={0.74}
          style={{
            padding: 10,
          }}>
          <Image
            source={brandLogo}
            style={{ width: 220, height: 220, borderRadius: 28 }}
            contentFit="cover"
            accessibilityLabel={APP_NAME}
          />
        </GlassSurface>
        <View className="mt-7 items-center">
          <AppText
            variant="display"
            tone="ink"
            className="text-center text-[26px] leading-tight"
            style={{ color: colors.ink }}>
            {APP_NAME}
          </AppText>
          <View
            style={{
              marginTop: 10,
              paddingHorizontal: 14,
              paddingVertical: 5,
              borderRadius: 999,
              backgroundColor: 'rgba(255, 255, 255, 0.65)',
            }}>
            <AppText
              variant="caption"
              font="sans-semibold"
              style={{ color: colors.cobalt, fontSize: 11.5 }}>
              Hindi · English · Hinglish
            </AppText>
          </View>
        </View>
      </View>
    </Animated.View>
  );
}
