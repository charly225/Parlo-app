import { Text, type TextProps } from 'react-native';

import { cn } from '@/lib/cn';

export type TextVariant =
  | 'display-lg-mobile'
  | 'headline-lg'
  | 'headline-md'
  | 'headline-sm'
  | 'title-md'
  | 'body-md'
  | 'body-sm'
  | 'caption'
  | 'label-lg'
  | 'label-md'
  | 'label-sm';

export type TextTone =
  | 'default'
  | 'muted'
  | 'primary'
  | 'success'
  | 'warning'
  | 'error'
  // Text placed on a filled surface (buttons, badges).
  | 'on-primary'
  | 'on-primary-container'
  | 'on-terracotta';

// DESIGN.md §3: Plus Jakarta Sans for display, headline, title and label-lg; Inter otherwise.
const VARIANT_CLASSES: Record<TextVariant, string> = {
  'display-lg-mobile': 'font-display text-display-lg-mobile',
  'headline-lg': 'font-headline text-headline-lg',
  'headline-md': 'font-headline text-headline-md',
  'headline-sm': 'font-headline text-headline-sm',
  'title-md': 'font-title text-title-md',
  'body-md': 'font-body text-body-md',
  'body-sm': 'font-body text-body-sm',
  caption: 'font-body text-body-sm',
  'label-lg': 'font-label-lg text-label-lg',
  'label-md': 'font-label text-label-md',
  'label-sm': 'font-label text-label-sm uppercase',
};

const TONE_CLASSES: Record<TextTone, string> = {
  default: 'text-on-surface',
  muted: 'text-on-surface-muted',
  primary: 'text-primary',
  success: 'text-success',
  warning: 'text-on-warning-container',
  error: 'text-error',
  'on-primary': 'text-on-primary',
  'on-primary-container': 'text-on-primary-container',
  'on-terracotta': 'text-on-terracotta',
};

export type AppTextProps = TextProps & {
  variant?: TextVariant;
  tone?: TextTone;
  /** Marks English learning content so screen readers and TTS use an English voice. */
  english?: boolean;
  /** Tabular figures for counters, durations and scores. */
  tabularNums?: boolean;
  /** Layout classes only: font, size and color come from `variant` and `tone`. */
  className?: string;
};

export function AppText({
  variant = 'body-md',
  tone = 'default',
  english = false,
  tabularNums = false,
  className,
  ...rest
}: AppTextProps) {
  return (
    <Text
      accessibilityLanguage={english ? 'en-US' : undefined}
      {...rest}
      className={cn(
        VARIANT_CLASSES[variant],
        TONE_CLASSES[tone],
        tabularNums && 'tabular-nums',
        className,
      )}
    />
  );
}
