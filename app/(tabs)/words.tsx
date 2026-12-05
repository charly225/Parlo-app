import { useRouter } from 'expo-router';

import { ScreenPlaceholder } from '@/components/ScreenPlaceholder';

export default function WordsScreen() {
  const router = useRouter();

  return (
    <ScreenPlaceholder
      title="Mots"
      route="/words"
      safeArea="top"
      actions={[
        { label: 'Détail du mot « demo »', onPress: () => router.push('/word/demo') },
        { label: 'Mes Flashcards', onPress: () => router.push('/flashcards') },
      ]}
    />
  );
}
