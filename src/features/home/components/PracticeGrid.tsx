import { AudioLines, Layers2 } from 'lucide-react-native';
import { View } from 'react-native';

import type { LucideIcon } from '@/components/icons';
import { AppText, Badge, Card, Icon } from '@/components/ui';
import { cn } from '@/lib/cn';

export type PracticeGridProps = {
  dueCount: number;
  dueLabel: string;
  onFreeSpeak: () => void;
  onFlashcards: () => void;
};

type PracticeTileProps = {
  icon: LucideIcon;
  /** Background + icon color classes of the 44 px icon square. */
  iconContainerClass: string;
  iconClass: string;
  title: string;
  subtitle: string;
  showDot: boolean;
  onPress: () => void;
};

// DESIGN.md §5 "Interactive" card: square, outline-variant border, 44 px icon square.
function PracticeTile({ icon, iconContainerClass, iconClass, title, subtitle, showDot, onPress }: PracticeTileProps) {
  return (
    <Card
      variant="interactive"
      padding="lg"
      accessibilityLabel={`${title}, ${subtitle}`}
      onPress={onPress}
      className="aspect-square flex-1 justify-between gap-3"
    >
      <View className={cn('h-11 w-11 items-center justify-center rounded-sm', iconContainerClass)}>
        <Icon icon={icon} size={24} className={iconClass} />
      </View>
      <View className="gap-1">
        <AppText variant="title-md">{title}</AppText>
        <View className="flex-row items-center gap-1">
          {showDot && <Badge variant="dot" />}
          <AppText variant="body-sm" tone="muted" tabularNums className="flex-1">
            {subtitle}
          </AppText>
        </View>
      </View>
    </Card>
  );
}

export function PracticeGrid({ dueCount, dueLabel, onFreeSpeak, onFlashcards }: PracticeGridProps) {
  return (
    <View className="gap-3">
      <AppText variant="headline-sm" accessibilityRole="header">
        Entraînement libre
      </AppText>
      <View className="flex-row gap-3">
        <PracticeTile
          icon={AudioLines}
          iconContainerClass="bg-terracotta-container"
          iconClass="text-terracotta"
          title="Discussion libre"
          subtitle="Parler avec Maya (IA)"
          showDot={false}
          onPress={onFreeSpeak}
        />
        <PracticeTile
          icon={Layers2}
          iconContainerClass="bg-primary-container"
          iconClass="text-primary"
          title="Mes Flashcards"
          subtitle={dueLabel}
          showDot={dueCount > 0}
          onPress={onFlashcards}
        />
      </View>
    </View>
  );
}
