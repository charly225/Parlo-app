import { Pressable, ScrollView, Text, View } from 'react-native';

// Temporary screen to visually check NativeWind design tokens and fonts.
export default function DesignCheckScreen() {
  return (
    <ScrollView className="flex-1 bg-surface" contentContainerClassName="gap-5 px-5 py-8">
      <Text className="font-headline text-2xl text-on-surface">Design check</Text>
      <Text className="font-body text-sm text-on-surface-muted">
        Paragraphe en Inter : vérification des couleurs, rayons et polices de Parlo.
      </Text>

      <View className="gap-2 rounded-lg border border-outline-variant bg-surface-card p-5">
        <Text className="font-title text-base text-on-surface">Carte standard</Text>
        <Text className="font-body text-caption text-on-surface-muted">
          surface-card, bordure outline-variant, rounded-lg.
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        className="items-center rounded-lg bg-primary px-4 py-3 active:opacity-90"
      >
        <Text className="font-label-lg text-base text-on-primary">Bouton primary</Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        className="items-center rounded-full bg-terracotta px-6 py-3 active:opacity-90"
      >
        <Text className="font-label-lg text-base text-on-terracotta">Commencer à parler</Text>
      </Pressable>

      <View className="flex-row flex-wrap gap-2">
        <View className="rounded-full bg-success-container px-3 py-1">
          <Text className="font-label text-xs text-success">+ Ajoutés</Text>
        </View>
        <View className="rounded-full border border-warning-border bg-warning-container px-3 py-1">
          <Text className="font-label text-xs text-on-warning-container">À retravailler</Text>
        </View>
        <View className="rounded-full bg-error-container px-3 py-1">
          <Text className="font-label text-xs text-error">Erreur réseau</Text>
        </View>
      </View>
    </ScrollView>
  );
}
