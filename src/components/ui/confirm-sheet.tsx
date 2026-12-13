import { useEffect, type ComponentRef, type RefObject } from 'react';
import { BlurView } from 'expo-blur';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '@/components/ui/app-text';
import { useRootBlurTarget } from '@/components/ui/blur-target-context';
import { GlassSurface } from '@/components/ui/glass-surface';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useTheme } from '@/theme/ThemeProvider';

type ConfirmSheetProps = {
  visible: boolean;
  title?: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  busy?: boolean;
  error?: string | null;
  blurTarget?: RefObject<ComponentRef<typeof View> | null>;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ConfirmSheet({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancel',
  busy = false,
  error = null,
  blurTarget,
  onCancel,
  onConfirm,
}: ConfirmSheetProps) {
  const { colors } = useTheme();
  const { targetRef: rootTargetRef } = useRootBlurTarget();
  const resolvedTarget = blurTarget ?? rootTargetRef;
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withTiming(visible ? 1 : 0, { duration: visible ? 200 : 160 });
  }, [visible, opacity]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const canBlurAndroid = Platform.OS === 'android' && Boolean(resolvedTarget?.current);

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          inset: 0,
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
        },
        containerStyle,
      ]}
      pointerEvents="box-none">
      {Platform.OS === 'ios' || canBlurAndroid ? (
        <BlurView
          tint="light"
          intensity={72}
          blurTarget={Platform.OS === 'android' ? resolvedTarget : undefined}
          blurMethod={Platform.OS === 'android' ? 'dimezisBlurViewSdk31Plus' : undefined}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
      ) : null}
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor:
              Platform.OS === 'ios' || canBlurAndroid
                ? 'rgba(26, 33, 56, 0.24)'
                : 'rgba(26, 33, 56, 0.42)',
          },
        ]}
        pointerEvents="none"
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Cancel"
        onPress={onCancel}
        style={StyleSheet.absoluteFill}
      />

      <GlassSurface
        liveBlur
        blurTarget={canBlurAndroid ? resolvedTarget : undefined}
        borderRadius={30}
        intensity={80}
        tintOpacity={0.92}
        style={{
          width: '90%',
          maxWidth: 350,
          alignSelf: 'center',
        }}>
        <View pointerEvents="auto">
          <View className="px-6 pt-6 pb-2">
            {title ? (
              <AppText variant="headline" tone="ink" style={{ textAlign: 'center', color: colors.ink }}>
                {title}
              </AppText>
            ) : null}
            <AppText
              variant="body"
              tone="soft"
              className={title ? 'mt-2 text-center' : 'text-[15.5px] leading-[23px] text-center'}
              style={{ textAlign: 'center', color: colors.inkSoft }}>
              {message}
            </AppText>
            {error ? (
              <AppText variant="small" tone="danger" className="mt-2 text-center">
                {error}
              </AppText>
            ) : null}
          </View>
          <View className="flex-row px-5 pb-6 gap-2.5 pt-4">
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={cancelLabel}
              scaleTo={0.96}
              haptic="tap"
              disabled={busy}
              onPress={onCancel}
              style={{
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: 12,
                paddingHorizontal: 8,
                borderRadius: 999,
                backgroundColor: 'rgba(21, 25, 40, 0.07)',
              }}>
              <AppText
                variant="button"
                tone="ink"
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
                style={{ textAlign: 'center', color: colors.ink }}>
                {cancelLabel}
              </AppText>
            </PressableScale>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={confirmLabel}
              scaleTo={0.96}
              haptic="tap"
              disabled={busy}
              onPress={onConfirm}
              style={{
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: 12,
                paddingHorizontal: 8,
                borderRadius: 999,
                backgroundColor: colors.accent,
              }}>
              <AppText
                variant="button"
                tone="accentOn"
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
                style={{ textAlign: 'center', color: colors.accentOn }}>
                {confirmLabel}
              </AppText>
            </PressableScale>
          </View>
        </View>
      </GlassSurface>
    </Animated.View>
  );
}
