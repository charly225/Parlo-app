import { View } from 'react-native';

import { cn } from '@/lib/cn';

import type { LucideIcon } from '../icons';
import { AppText, type TextTone } from './AppText';
import { Icon } from './Icon';

export type FeedbackChipVariant = 'success' | 'improve' | 'error';

export type FeedbackChipProps = {
  variant: FeedbackChipVariant;
  label: string;
  icon?: LucideIcon;
};

type ChipStyle = { container: string; tone: TextTone; iconColor: string };

// DESIGN.md §2.3 and §8.1–3: red is only for technical errors, never for learning feedback.
const VARIANT_STYLES: Record<FeedbackChipVariant, ChipStyle> = {
  success: {
    container: 'border-success-container bg-success-container',
    tone: 'success',
    iconColor: 'text-success',
  },
  improve: {
    container: 'border-warning-border bg-warning-container',
    tone: 'warning',
    iconColor: 'text-on-warning-container',
  },
  error: {
    container: 'border-error-container bg-error-container',
    tone: 'error',
    iconColor: 'text-error',
  },
};

export function FeedbackChip({ variant, label, icon }: FeedbackChipProps) {
  const style = VARIANT_STYLES[variant];

  return (
    <View
      className={cn(
        'flex-row items-center gap-1 self-start rounded-full border px-3 py-1',
        style.container,
      )}
    >
      {icon !== undefined && <Icon icon={icon} size={14} className={style.iconColor} />}
      <AppText variant="label-md" tone={style.tone}>
        {label}
      </AppText>
    </View>
  );
}
