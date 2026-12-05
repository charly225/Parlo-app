import {
  ArrowLeft,
  Check,
  ChevronRight,
  Flame,
  Mic,
  MicOff,
  RotateCcw,
  TriangleAlert,
  X,
} from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import {
  AppText,
  Badge,
  Button,
  Card,
  FeedbackChip,
  Icon,
  IconButton,
  Screen,
  type ButtonVariant,
  type TextTone,
  type TextVariant,
} from '@/components/ui';

// Dev-only screen: shows every UI kit component and its variants.

const noop = () => undefined;

const TEXT_VARIANTS: readonly TextVariant[] = [
  'display-lg-mobile',
  'headline-lg',
  'headline-md',
  'headline-sm',
  'title-md',
  'body-md',
  'body-sm',
  'caption',
  'label-lg',
  'label-md',
  'label-sm',
];

const TEXT_TONES: readonly TextTone[] = ['default', 'muted', 'primary', 'success', 'warning', 'error'];

const BUTTON_VARIANTS: readonly ButtonVariant[] = ['primary', 'cta', 'secondary', 'ghost'];

type SectionProps = { title: string; children: ReactNode };

function Section({ title, children }: SectionProps) {
  return (
    <View className="gap-3">
      <AppText variant="label-sm" tone="muted">
        {title}
      </AppText>
      {children}
    </View>
  );
}

export default function DesignCheckScreen() {
  return (
    <Screen scroll className="gap-8 py-8">
      <View className="gap-2">
        <AppText variant="headline-lg">Design check</AppText>
        <AppText variant="body-sm" tone="muted">
          Kit UI de Parlo : toutes les variantes et leurs états.
        </AppText>
      </View>

      <Section title="AppText · variantes">
        {TEXT_VARIANTS.map((variant) => (
          <AppText key={variant} variant={variant}>
            {variant}
          </AppText>
        ))}
        <AppText variant="headline-sm" english>
          Could you tell me the way to the station?
        </AppText>
      </Section>

      <Section title="AppText · tons">
        {TEXT_TONES.map((tone) => (
          <AppText key={tone} tone={tone}>
            Ton {tone}
          </AppText>
        ))}
      </Section>

      {BUTTON_VARIANTS.map((variant) => (
        <Section key={variant} title={`Button · ${variant}`}>
          <Button variant={variant} label="Sans icône" onPress={noop} />
          <Button variant={variant} label="Avec icône" icon={Mic} onPress={noop} />
          <Button variant={variant} label="Désactivé" icon={Mic} disabled onPress={noop} />
          <Button variant={variant} label="Chargement" icon={Mic} loading onPress={noop} />
          <Button variant={variant} label="Pleine largeur" fullWidth onPress={noop} />
        </Section>
      ))}

      <Section title="IconButton">
        <View className="flex-row gap-3">
          <IconButton icon={ArrowLeft} accessibilityLabel="Retour" onPress={noop} />
          <IconButton icon={X} accessibilityLabel="Fermer" onPress={noop} />
          <IconButton icon={RotateCcw} accessibilityLabel="Réécouter" onPress={noop} />
          <IconButton icon={X} accessibilityLabel="Fermer (désactivé)" disabled onPress={noop} />
        </View>
      </Section>

      <Section title="Card">
        <Card className="gap-1">
          <AppText variant="title-md">Carte default</AppText>
          <AppText variant="body-sm" tone="muted">
            Bordure outline-variant, rounded-lg, sans ombre.
          </AppText>
        </Card>

        <Card variant="highlighted" className="gap-3">
          <AppText variant="label-sm" tone="primary">
            Prochaine session
          </AppText>
          <AppText variant="headline-md">Carte highlighted</AppText>
          <Button variant="cta" label="Commencer à parler" icon={Mic} fullWidth onPress={noop} />
        </Card>

        <Card
          variant="interactive"
          padding="lg"
          accessibilityLabel="Carte interactive, ouvrir"
          onPress={noop}
          className="flex-row items-center justify-between"
        >
          <AppText variant="title-md">Carte interactive</AppText>
          <Icon icon={ChevronRight} className="text-on-surface-muted" />
        </Card>

        <Card
          variant="interactive"
          padding="lg"
          disabled
          accessibilityLabel="Carte interactive désactivée"
          onPress={noop}
        >
          <AppText variant="title-md">Carte interactive désactivée</AppText>
        </Card>

        <View className="flex-row gap-3">
          {['12', '86 %', '+40'].map((value) => (
            <Card key={value} padding="md" className="flex-1 gap-1">
              <AppText variant="headline-md" tabularNums>
                {value}
              </AppText>
              <AppText variant="caption" tone="muted">
                Padding md
              </AppText>
            </Card>
          ))}
        </View>
      </Section>

      <Section title="Badge">
        <View className="flex-row flex-wrap items-center gap-3">
          <Badge variant="numeric" icon={Flame} value={5} unit="jours" />
          <Badge variant="numeric" icon={Check} value={128} iconTone="primary" />
          <Badge variant="status" label="Niveau A2" />
          <Badge variant="dot" accessibilityLabel="Nouveau" />
        </View>
      </Section>

      <Section title="FeedbackChip">
        <View className="flex-row flex-wrap gap-2">
          <FeedbackChip variant="success" label="+ Ajoutés" />
          <FeedbackChip variant="success" label="Réussi" icon={Check} />
          <FeedbackChip variant="improve" label="À retravailler" />
          <FeedbackChip variant="improve" label="Faux ami" icon={TriangleAlert} />
          <FeedbackChip variant="error" label="Erreur réseau" />
          <FeedbackChip variant="error" label="Micro indisponible" icon={MicOff} />
        </View>
      </Section>
    </Screen>
  );
}
