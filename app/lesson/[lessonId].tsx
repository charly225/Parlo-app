import { useLocalSearchParams, useRouter } from 'expo-router';

import { ScreenPlaceholder } from '@/components/ScreenPlaceholder';

export default function LessonScreen() {
  const router = useRouter();
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();

  return (
    <ScreenPlaceholder
      title={`Leçon guidée · ${lessonId}`}
      route="/lesson/[lessonId]"
      actions={[{ label: 'Terminer', onPress: () => router.replace('/summary/demo') }]}
    />
  );
}
