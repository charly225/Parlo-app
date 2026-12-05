import { ActivityIndicator } from 'react-native';

import { cn } from '@/lib/cn';

import type { LucideIcon } from '../icons';
import { AppText, type TextTone, type TextVariant } from './AppText';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';

export type ButtonVariant = 'primary' | 'cta' | 'secondary' | 'ghost';

export type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  /** Optional Lucide icon shown before the label. */
  icon?: LucideIcon;
  fullWidth?: boolean;
  /** 40 % opacity, no interaction. */
  disabled?: boolean;
  /** Shows a spinner in place of the icon and blocks presses. */
  loading?: boolean;
  /** Defaults to `label`. */
  accessibilityLabel?: string;
  accessibilityHint?: string;
};

type VariantStyle = {
  container: string;
  labelVariant: TextVariant;
  labelTone: TextTone;
  /** Text color class used for the icon and the spinner. */
  contentColor: string;
};

// DESIGN.md §5 "Boutons". A transparent border keeps every variant the same height.
const VARIANT_STYLES: Record<ButtonVariant, VariantStyle> = {
  primary: {
    container: 'min-h-12 rounded-lg border border-transparent bg-primary px-6 py-3',
    labelVariant: 'label-lg',
    labelTone: 'on-primary',
    contentColor: 'text-on-primary',
  },
  cta: {
    container: 'min-h-12 rounded-full border border-transparent bg-terracotta px-6 py-3',
    labelVariant: 'label-lg',
    labelTone: 'on-terracotta',
    contentColor: 'text-on-terracotta',
  },
  secondary: {
    container: 'min-h-12 rounded-lg border border-outline-variant bg-surface-card px-6 py-3',
    labelVariant: 'label-lg',
    labelTone: 'default',
    contentColor: 'text-on-surface',
  },
  ghost: {
    container: 'min-h-11 rounded-full px-4 py-2',
    labelVariant: 'label-md',
    labelTone: 'muted',
    contentColor: 'text-on-surface-muted',
  },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  fullWidth = false,
  disabled = false,
  loading = false,
  accessibilityLabel,
  accessibilityHint,
}: ButtonProps) {
  const style = VARIANT_STYLES[variant];
  const iconSize = variant === 'ghost' ? 16 : 20;

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      className={cn(
        'flex-row items-center justify-center gap-2',
        style.container,
        fullWidth ? 'self-stretch' : 'self-start',
        disabled && 'opacity-disabled',
      )}
    >
      {loading ? (
        <ActivityIndicator size="small" className={style.contentColor} />
      ) : (
        icon !== undefined && <Icon icon={icon} size={iconSize} className={style.contentColor} />
      )}
      <AppText variant={style.labelVariant} tone={style.labelTone} numberOfLines={1}>
        {label}
      </AppText>
    </PressableScale>
  );
}
