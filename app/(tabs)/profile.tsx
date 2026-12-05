import { useRouter } from 'expo-router';

import { ScreenPlaceholder, type PlaceholderAction } from '@/components/ScreenPlaceholder';

export default function ProfileScreen() {
  const router = useRouter();

  // Dev-only entry to the design check screen (route is also guarded in app/_layout.tsx).
  const actions: PlaceholderAction[] = __DEV__
    ? [{ label: 'Design check (dev)', onPress: () => router.push('/dev/design-check') }]
    : [];

  return <ScreenPlaceholder title="Profil" route="/profile" safeArea="top" actions={actions} />;
}
