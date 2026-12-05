import { useLocalSearchParams, useRouter } from 'expo-router';

import { ScreenPlaceholder } from '@/components/ScreenPlaceholder';

export default function SummaryScreen() {
  const router = useRouter();
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>();

  return (
    <ScreenPlaceholder
      title={`Résumé de session · ${sessionId}`}
      route="/summary/[sessionId]"
      actions={[{ label: 'Continuer vers le parcours', onPress: () => router.dismissTo('/') }]}
    />
  );
}
