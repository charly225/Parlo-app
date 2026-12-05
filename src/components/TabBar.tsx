import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useRouter, type Href } from 'expo-router';
import { Text, View } from 'react-native';

import { Bookmark, ICON_STROKE_WIDTH, Mic, TrendingUp, User, type LucideIcon } from './icons';
import { PressableScale } from './ui';

type TabBarItem = {
  label: string;
  Icon: LucideIcon;
} & (
  | { kind: 'tab'; routeName: string }
  // "Parler" is an action that opens a stack screen, not a real tab (DESIGN.md §8.22).
  | { kind: 'action'; href: Href }
);

const ITEMS: readonly TabBarItem[] = [
  { kind: 'tab', routeName: 'index', label: 'Parcours', Icon: TrendingUp },
  { kind: 'action', href: '/free-speak', label: 'Parler', Icon: Mic },
  { kind: 'tab', routeName: 'words', label: 'Mots', Icon: Bookmark },
  { kind: 'tab', routeName: 'profile', label: 'Profil', Icon: User },
];

type TabBarButtonProps = {
  label: string;
  Icon: LucideIcon;
  active: boolean;
  role: 'tab' | 'button';
  onPress: () => void;
};

function TabBarButton({ label, Icon, active, role, onPress }: TabBarButtonProps) {
  const colorClass = active ? 'text-primary' : 'text-on-surface-muted';

  return (
    <PressableScale
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityState={role === 'tab' ? { selected: active } : undefined}
      onPress={onPress}
      pressedScale={0.96}
      className="flex-1 items-center gap-1 rounded-sm py-2"
    >
      <Icon size={24} strokeWidth={ICON_STROKE_WIDTH} className={colorClass} />
      <Text className={`font-label text-xs tracking-[0.2px] ${colorClass}`}>{label}</Text>
    </PressableScale>
  );
}

export function TabBar({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const router = useRouter();
  const focusedRoute = state.routes[state.index];

  return (
    <View
      className="flex-row border-t border-outline-variant bg-surface-card px-2 pt-1"
      style={{ paddingBottom: Math.max(insets.bottom, 8) }}
    >
      {ITEMS.map((item) => {
        if (item.kind === 'action') {
          return (
            <TabBarButton
              key={item.label}
              label={item.label}
              Icon={item.Icon}
              active={false}
              role="button"
              onPress={() => router.push(item.href)}
            />
          );
        }

        const route = state.routes.find((r) => r.name === item.routeName);
        if (route === undefined) {
          return null;
        }
        const focused = focusedRoute?.key === route.key;

        return (
          <TabBarButton
            key={route.key}
            label={item.label}
            Icon={item.Icon}
            active={focused}
            role="tab"
            onPress={() => {
              const event = emitter.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!focused && !event.defaultPrevented) {
                navigateToTab(route.key);
              }
            }}
          />
        );
      })}
    </View>
  );
}
