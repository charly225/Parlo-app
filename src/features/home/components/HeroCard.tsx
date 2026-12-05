import { Mic } from 'lucide-react-native';
import { View } from 'react-native';

import { AppText, Button, Card } from '@/components/ui';

import type { HomeHero } from '../homeData';

export type HeroCardProps = {
  hero: HomeHero;
  onStartLesson: (lessonId: string) => void;
  onFreeSpeak: () => void;
};

// DESIGN.md §5 "Action / hero" card: primary-border, padding xl, overline, title, meta, voice CTA.
export function HeroCard({ hero, onStartLesson, onFreeSpeak }: HeroCardProps) {
  if (hero.kind === 'up-to-date') {
    return (
      <Card variant="highlighted" className="gap-4">
        <View className="gap-1">
          <AppText variant="headline-md" accessibilityRole="header">
            Parcours à jour
          </AppText>
          <AppText variant="body-sm" tone="muted">
            De nouvelles leçons arrivent bientôt
          </AppText>
        </View>
        <Button variant="cta" icon={Mic} label="Parler avec Maya" fullWidth onPress={onFreeSpeak} />
      </Card>
    );
  }

  return (
    <Card variant="highlighted" className="gap-4">
      <View className="gap-1">
        <AppText variant="label-sm" tone="primary">
          Prochaine session
        </AppText>
        <AppText variant="headline-md" accessibilityRole="header">
          {hero.title}
        </AppText>
        <AppText variant="body-sm" tone="muted" tabularNums>
          {hero.meta}
        </AppText>
      </View>
      <Button
        variant="cta"
        icon={Mic}
        label="Commencer à parler"
        accessibilityLabel={hero.accessibilityLabel}
        fullWidth
        onPress={() => onStartLesson(hero.lessonId)}
      />
    </Card>
  );
}
