import type { ReactNode } from 'react';
import type { ViewProps } from 'react-native';
import { ScrollView, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { AmbientBackdrop } from '@/components/ui/ambient-backdrop';
import { cn } from '@/lib/cn';
import { layout } from '@/theme/scale';

type ScreenProps = ViewProps & {
  children: ReactNode;
  scroll?: boolean;
  scrollRef?: any;
  padded?: boolean;
  edges?: Edge[];
  bottomSpace?: number;
  contentClassName?: string;
  gradient?: boolean;
};

export function Screen({
  children,
  scroll = false,
  scrollRef,
  padded = false,
  edges = ['top', 'left', 'right'],
  bottomSpace = 0,
  className,
  contentClassName,
  gradient = true,
  ...rest
}: ScreenProps) {
  const body = (
    <View className={cn('flex-1', padded && 'px-5', contentClassName)} {...rest}>
      {children}
    </View>
  );

  return (
    <View className={cn('flex-1 bg-paper', className)} style={{ position: 'relative', backgroundColor: '#EAF0FA' }}>
      {gradient ? <AmbientBackdrop /> : null}
      <SafeAreaView edges={edges} style={{ flex: 1, backgroundColor: 'transparent' }}>
        {scroll ? (
          <ScrollView
            ref={scrollRef}
            className="flex-1"
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: bottomSpace, flexGrow: 1 }}>
            {body}
          </ScrollView>
        ) : (
          body
        )}
      </SafeAreaView>
    </View>
  );
}

export { layout };
