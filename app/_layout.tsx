import '../global.css';

import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import { DataProvider } from '@/data';

// Keep the native splash screen visible until fonts are ready.
void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // Only the weights used in DESIGN.md §3. Keys must match tailwind.config.js fontFamily.
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  const ready = fontsLoaded || fontError !== null;

  useEffect(() => {
    if (ready) {
      void SplashScreen.hideAsync();
    }
  }, [ready]);

  if (!ready) {
    return null;
  }

  return (
    <DataProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        {/* Swipe-to-dismiss is off: closing goes through the abandon dialog (DESIGN.md §8.21). */}
        <Stack.Screen
          name="lesson/[lessonId]"
          options={{ presentation: 'fullScreenModal', gestureEnabled: false }}
        />
        {/* Going back leads to the summary, not to the previous screen (DESIGN.md §8.27). */}
        <Stack.Screen name="free-speak" options={{ gestureEnabled: false }} />
        <Stack.Screen name="flashcards" />
        {/* Always reached with router.replace. */}
        <Stack.Screen name="summary/[sessionId]" options={{ gestureEnabled: false }} />
        {/* Word detail bottom sheet (DESIGN.md §8.16, §8.30). */}
        <Stack.Screen
          name="word/[wordId]"
          options={{
            presentation: 'formSheet',
            sheetAllowedDetents: [0.6, 1],
            sheetGrabberVisible: true,
          }}
        />
        <Stack.Protected guard={__DEV__}>
          <Stack.Screen name="dev/design-check" />
        </Stack.Protected>
      </Stack>
    </DataProvider>
  );
}
