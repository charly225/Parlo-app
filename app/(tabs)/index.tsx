import { useRouter } from 'expo-router';

import { ScreenPlaceholder } from '@/components/ScreenPlaceholder';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <ScreenPlaceholder
      title="Accueil"
      route="/"
      safeArea="top"
      actions={[{ label: 'Ouvrir la leçon « demo »', onPress: () => router.push('/lesson/demo') }]}
    />
  );
}
