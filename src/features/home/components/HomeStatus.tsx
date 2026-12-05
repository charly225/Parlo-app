import { RotateCcw } from 'lucide-react-native';
import { ActivityIndicator, View } from 'react-native';

import { AppText, Button, Card } from '@/components/ui';

export function HomeLoading() {
  return (
    <View className="flex-1 items-center justify-center">
      <ActivityIndicator size="large" className="text-primary" accessibilityLabel="Chargement de l'accueil" />
    </View>
  );
}

export type HomeErrorProps = {
  onRetry: () => void;
};

export function HomeError({ onRetry }: HomeErrorProps) {
  return (
    <View className="flex-1 justify-center">
      <Card className="gap-3">
        <AppText variant="title-md" tone="error" accessibilityRole="alert">
          Impossible de charger l'accueil
        </AppText>
        <AppText variant="body-sm" tone="muted">
          Tes données n'ont pas pu être lues. Réessaie dans un instant.
        </AppText>
        <Button variant="secondary" icon={RotateCcw} label="Réessayer" onPress={onRetry} />
      </Card>
    </View>
  );
}
