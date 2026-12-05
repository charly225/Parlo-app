import { Flame } from 'lucide-react-native';
import { View } from 'react-native';

import { AppText, Badge } from '@/components/ui';

import type { HomeStreak } from '../homeData';

export type HomeHeaderProps = {
  greeting: string;
  levelLabel: string;
  /** null ⇒ the streak badge is hidden. */
  streak: HomeStreak | null;
};

export function HomeHeader({ greeting, levelLabel, streak }: HomeHeaderProps) {
  return (
    <View className="flex-row items-center justify-between gap-2">
      <AppText variant="headline-lg" accessibilityRole="header" numberOfLines={1} className="flex-1">
        {greeting}
      </AppText>
      <View className="flex-row items-center gap-2">
        {streak !== null && (
          <Badge
            variant="numeric"
            icon={Flame}
            value={streak.days}
            unit={streak.unit}
            accessibilityLabel={streak.accessibilityLabel}
          />
        )}
        <Badge variant="status" label={levelLabel} />
      </View>
    </View>
  );
}
