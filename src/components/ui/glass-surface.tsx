import type { ComponentRef, ReactNode, RefObject } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import {
  GlassContainer,
  GlassView,
  isLiquidGlassAvailable,
  type GlassStyle,
} from 'expo-glass-effect';

type GlassSurfaceProps = {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  borderRadius?: number;
  intensity?: number;
  tintOpacity?: number;
  glassStyle?: GlassStyle;
  interactive?: boolean;
  borderless?: boolean;
  /**
   * Enable native OS blur / Liquid Glass. On Android, pass `blurTarget` pointing
   * to a single sibling `<BlurTargetView>` outside any scrollable list.
   */
  liveBlur?: boolean;
  blurTarget?: RefObject<ComponentRef<typeof View> | null>;
};

export function GlassSurface({
  children,
  style,
  contentStyle,
  borderRadius = 24,
  intensity = 58,
  tintOpacity = 0.78,
  glassStyle = 'regular',
  interactive = false,
  liveBlur = false,
  blurTarget,
}: GlassSurfaceProps) {
  const useNativeLiquidGlass =
    liveBlur && Platform.OS === 'ios' && isLiquidGlassAvailable();

  if (useNativeLiquidGlass) {
    return (
      <GlassView
        glassEffectStyle={glassStyle}
        colorScheme="light"
        isInteractive={interactive}
        style={[{ borderRadius, overflow: 'hidden' }, style]}>
        <View style={contentStyle}>{children}</View>
      </GlassView>
    );
  }

  const useIOSBlur = liveBlur && Platform.OS === 'ios';
  const useAndroidBlur = liveBlur && Platform.OS === 'android' && Boolean(blurTarget);

  return (
    <View
      style={[
        {
          borderRadius,
          overflow: 'hidden',
          backgroundColor:
            useIOSBlur || useAndroidBlur
              ? `rgba(255, 255, 255, ${Math.min(0.66, tintOpacity)})`
              : `rgba(255, 255, 255, ${tintOpacity})`,
        },
        style,
      ]}>
      {useIOSBlur ? (
        <BlurView
          intensity={intensity}
          tint="systemUltraThinMaterialLight"
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
      ) : null}
      {useAndroidBlur ? (
        <BlurView
          intensity={intensity}
          tint="light"
          blurTarget={blurTarget}
          blurMethod="dimezisBlurViewSdk31Plus"
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
      ) : null}
      <View style={contentStyle}>{children}</View>
    </View>
  );
}

export function GlassGroup({
  children,
  spacing = 10,
  style,
}: {
  children: ReactNode;
  spacing?: number;
  style?: StyleProp<ViewStyle>;
}) {
  if (Platform.OS === 'ios' && isLiquidGlassAvailable()) {
    return (
      <GlassContainer spacing={spacing} style={style}>
        {children}
      </GlassContainer>
    );
  }
  return <View style={style}>{children}</View>;
}
