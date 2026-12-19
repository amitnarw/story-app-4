import { useEffect, useState, type ComponentRef, type RefObject } from 'react';
import { BookOpen, Heart, Settings } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { GlassGroup, GlassSurface } from '@/components/ui/glass-surface';
import { useI18n } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { useTheme } from '@/theme/ThemeProvider';

const TABS = [
  { icon: BookOpen, key: 'tabs.home' as const },
  { icon: Heart, key: 'tabs.saved' as const },
  { icon: Settings, key: 'tabs.settings' as const },
];

type TabBarProps = {
  activeIndex: number;
  onChangeTab: (index: number) => void;
  blurTarget?: RefObject<ComponentRef<typeof View> | null>;
  scrollX?: SharedValue<number>;
  pageWidth?: number;
  bottomOffset?: number;
};

function TabItem({
  tab,
  index,
  focused,
  onPress,
}: {
  tab: (typeof TABS)[number];
  index: number;
  focused: boolean;
  onPress: (index: number) => void;
}) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const Icon = tab.icon;
  const label = t(tab.key);

  const focusAnim = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    focusAnim.value = withSpring(focused ? 1 : 0, {
      stiffness: 380,
      damping: 26,
      mass: 0.7,
    });
  }, [focused, focusAnim]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: interpolate(focusAnim.value, [0, 1], [1, 1.12]) },
      { translateY: interpolate(focusAnim.value, [0, 1], [0, -1]) },
    ],
  }));

  return (
    <Pressable
      key={tab.key}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={label}
      onPress={() => {
        haptics.tap();
        onPress(index);
      }}
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
        borderRadius: 26,
        gap: 2,
      }}>
      <Animated.View style={iconStyle}>
        <Icon
          size={19}
          color={focused ? colors.accent : colors.muted}
          strokeWidth={focused ? 2.3 : 1.8}
        />
      </Animated.View>
      <AppText
        variant="caption"
        font={focused ? 'sans-semibold' : 'sans'}
        style={{
          fontSize: 10.5,
          color: focused ? colors.ink : colors.muted,
        }}>
        {label}
      </AppText>
    </Pressable>
  );
}

export function TabBar({
  activeIndex,
  onChangeTab,
  blurTarget,
  scrollX,
  pageWidth = 0,
  bottomOffset = 0,
}: TabBarProps) {
  const insets = useSafeAreaInsets();
  const [rowWidth, setRowWidth] = useState(0);
  const fallbackIndex = useSharedValue(activeIndex);

  useEffect(() => {
    fallbackIndex.value = withSpring(activeIndex, {
      stiffness: 360,
      damping: 28,
      mass: 0.75,
    });
  }, [activeIndex, fallbackIndex]);

  const innerPadding = 8;
  const slotWidth = rowWidth > innerPadding * 2 ? (rowWidth - innerPadding * 2) / TABS.length : 0;

  const pillAnimStyle = useAnimatedStyle(() => {
    if (slotWidth <= 0) {
      return { opacity: 0 };
    }
    const progress =
      scrollX && pageWidth > 0
        ? interpolate(
            scrollX.value,
            [0, pageWidth, pageWidth * 2],
            [0, 1, 2],
            Extrapolation.CLAMP,
          )
        : fallbackIndex.value;

    const scaleX = 1 + Math.abs(progress - Math.round(progress)) * 0.1;

    return {
      opacity: 1,
      width: slotWidth,
      transform: [
        { translateX: innerPadding + progress * slotWidth },
        { scaleX },
      ],
    };
  });

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        bottom: bottomOffset > 0 ? bottomOffset : Math.max(insets.bottom, 10) + 6,
        left: 22,
        right: 22,
        zIndex: 9999,
      }}>
      <GlassSurface
        liveBlur
        blurTarget={blurTarget}
        borderRadius={34}
        intensity={72}
        tintOpacity={0.82}
        interactive>
        <View
          onLayout={(e) => setRowWidth(e.nativeEvent.layout.width)}
          style={{ position: 'relative' }}>
          {/* Crisp white elevated sliding pill indicator */}
          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: 'absolute',
                top: 6,
                bottom: 6,
                left: 0,
                borderRadius: 26,
                backgroundColor: '#FFFFFF',
              },
              pillAnimStyle,
            ]}
          />

          <GlassGroup
            spacing={8}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: innerPadding,
              paddingVertical: 6,
            }}>
            {TABS.map((tab, index) => (
              <TabItem
                key={tab.key}
                tab={tab}
                index={index}
                focused={activeIndex === index}
                onPress={onChangeTab}
              />
            ))}
          </GlassGroup>
        </View>
      </GlassSurface>
    </View>
  );
}
