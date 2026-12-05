import { useLocalSearchParams } from 'expo-router';

import { ScreenPlaceholder } from '@/components/ScreenPlaceholder';

export default function WordDetailSheet() {
  const { wordId } = useLocalSearchParams<{ wordId: string }>();

  return <ScreenPlaceholder title={`Détail du mot · ${wordId}`} route="/word/[wordId]" safeArea="none" />;
}
