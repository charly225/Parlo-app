import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from './ui';

export type PlaceholderAction = {
  label: string;
  onPress: () => void;
};

type ScreenPlaceholderProps = {
  title: string;
  /** Route path, shown to make navigation tests readable. */
  route: string;
  actions?: readonly PlaceholderAction[];
  /**
   * Which safe-area insets the screen applies itself:
   * "full" for stack screens, "top" when the tab bar handles the bottom,
   * "none" inside a sheet.
   */
  safeArea?: 'full' | 'top' | 'none';
  children?: ReactNode;
};

// Temporary screen used until each feature screen is built.
export function ScreenPlaceholder({
  title,
  route,
  actions = [],
  safeArea = 'full',
  children,
}: ScreenPlaceholderProps) {
  const insets = useSafeAreaInsets();
  const top = safeArea === 'none' ? 0 : insets.top;
  const bottom = safeArea === 'full' ? insets.bottom : 0;

  return (
    <View
      className="flex-1 gap-5 bg-surface px-5"
      style={{ paddingTop: top + 32, paddingBottom: bottom + 20 }}
    >
      <View className="gap-2">
        <Text className="font-headline text-2xl text-on-surface">{title}</Text>
        <Text className="font-body text-caption text-on-surface-muted">À venir · {route}</Text>
      </View>

      {actions.map((action) => (
        <PressableScale
          key={action.label}
          accessibilityRole="button"
          onPress={action.onPress}
          className="items-center rounded-lg border border-outline-variant bg-surface-card px-4 py-3"
        >
          <Text className="font-label-lg text-base text-on-surface">{action.label}</Text>
        </PressableScale>
      ))}

      {children}
    </View>
  );
}
