import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { GlassSurface } from '@/components/ui/glass-surface';
import { PressableScale } from '@/components/ui/pressable-scale';
import { cn } from '@/lib/cn';
import { useTheme } from '@/theme/ThemeProvider';

type IconButtonProps = {
  icon: LucideIcon;
  onPress?: () => void;
  label: string;
  selected?: boolean;
  size?: number;
  filled?: boolean;
  fill?: string;
  className?: string;
};

export function IconButton({
  icon: Icon,
  onPress,
  label,
  selected = false,
  size = 18,
  filled = false,
  fill,
  className,
}: IconButtonProps) {
  const { colors } = useTheme();
  const active = selected || filled;
  const iconFill = fill !== undefined ? fill : active ? colors.accent : 'transparent';

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      hitSlop={8}
      scaleTo={0.9}
      haptic="tap"
      onPress={onPress}
      className={cn('h-10 w-10', className)}>
      <GlassSurface
        liveBlur
        borderRadius={20}
        intensity={50}
        tintOpacity={active ? 0.85 : 0.72}
        interactive
        style={{ width: 40, height: 40 }}
        contentStyle={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <View
          style={{
            flex: 1,
            width: '100%',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: active ? colors.accentGlow : 'transparent',
          }}>
          <Icon
            size={size}
            color={active ? colors.accent : colors.ink}
            fill={iconFill}
            strokeWidth={1.9}
          />
        </View>
      </GlassSurface>
    </PressableScale>
  );
}
