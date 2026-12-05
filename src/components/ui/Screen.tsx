import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { cn } from '@/lib/cn';

export type SafeAreaEdge = 'top' | 'bottom';

export type ScreenProps = {
  children: ReactNode;
  /** Wraps the content in a vertical ScrollView. */
  scroll?: boolean;
  /**
   * Safe-area edges the screen pads itself. Use ['top'] when the tab bar
   * already handles the bottom inset, [] inside a sheet.
   */
  edges?: readonly SafeAreaEdge[];
  /** Layout classes for the content (gap, vertical padding…). */
  className?: string;
};

// DESIGN.md §4.1: screen side margin = xl (20px).
const CONTENT_CLASSES = 'px-5';

export function Screen({
  children,
  scroll = false,
  edges = ['top', 'bottom'],
  className,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const paddingTop = edges.includes('top') ? insets.top : 0;
  const paddingBottom = edges.includes('bottom') ? insets.bottom : 0;

  if (scroll) {
    return (
      <View className="flex-1 bg-surface" style={{ paddingTop }}>
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom }}
          keyboardShouldPersistTaps="handled"
        >
          <View className={cn(CONTENT_CLASSES, className)}>{children}</View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-surface" style={{ paddingTop, paddingBottom }}>
      <View className={cn('flex-1', CONTENT_CLASSES, className)}>{children}</View>
    </View>
  );
}
