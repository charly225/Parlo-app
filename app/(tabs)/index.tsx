import { useRouter } from 'expo-router';

import { Screen } from '@/components/ui';
import {
  HeroCard,
  HomeError,
  HomeHeader,
  HomeLoading,
  ModuleList,
  PracticeGrid,
  useHomeData,
} from '@/features/home';

export default function HomeScreen() {
  const router = useRouter();
  const { state, retry } = useHomeData();

  const openLesson = (lessonId: string) => router.push({ pathname: '/lesson/[lessonId]', params: { lessonId } });
  const openFreeSpeak = () => router.push('/free-speak');
  const openFlashcards = () => router.push('/flashcards');

  if (state.status !== 'ready') {
    // The tab bar handles the bottom inset.
    return (
      <Screen edges={['top']}>
        {state.status === 'loading' ? <HomeLoading /> : <HomeError onRetry={retry} />}
      </Screen>
    );
  }

  const { data } = state;
  return (
    <Screen scroll edges={['top']} className="gap-5 pb-8 pt-5">
      <HomeHeader greeting={data.greeting} levelLabel={data.levelLabel} streak={data.streak} />
      <HeroCard hero={data.hero} onStartLesson={openLesson} onFreeSpeak={openFreeSpeak} />
      <PracticeGrid
        dueCount={data.dueCount}
        dueLabel={data.dueLabel}
        onFreeSpeak={openFreeSpeak}
        onFlashcards={openFlashcards}
      />
      <ModuleList modules={data.modules} onOpenLesson={openLesson} />
    </Screen>
  );
}
