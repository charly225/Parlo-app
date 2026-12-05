import { useRouter } from 'expo-router';

import { ScreenPlaceholder } from '@/components/ScreenPlaceholder';

export default function FreeSpeakScreen() {
  const router = useRouter();

  return (
    <ScreenPlaceholder
      title="Discussion libre"
      route="/free-speak"
      // Swipe-back is disabled on this screen, so this is the way out on iOS.
      actions={[{ label: 'Terminer et voir le résumé', onPress: () => router.replace('/summary/demo') }]}
    />
  );
}
