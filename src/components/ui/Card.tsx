import type { ReactNode } from 'react';
import { View } from 'react-native';

import { cn } from '@/lib/cn';

import { PressableScale } from './PressableScale';

export type CardPadding = 'md' | 'lg' | 'xl';

type CardBaseProps = {
  children: ReactNode;
  /** DESIGN.md §4.1: xl for main cards, lg for secondary cards and items, md for metric tiles. */
  padding?: CardPadding;
  /** Layout classes only (gap, flex direction…). */
  className?: string;
};

type StaticCardProps = CardBaseProps & {
  variant?: 'default' | 'highlighted';
};

type InteractiveCardProps = CardBaseProps & {
  variant: 'interactive';
  onPress: () => void;
  accessibilityLabel: string;
  accessibilityHint?: string;
  disabled?: boolean;
};

export type CardProps = StaticCardProps | InteractiveCardProps;
export type CardVariant = NonNullable<CardProps['variant']>;

const PADDING_CLASSES: Record<CardPadding, string> = {
  md: 'p-3',
  lg: 'p-4',
  xl: 'p-5',
};

// Flat design: no shadow, separation by a 1px border (DESIGN.md §4.3, §8.7).
const BASE_CLASSES = 'rounded-lg border bg-surface-card';

export function Card(props: CardProps) {
  const padding = PADDING_CLASSES[props.padding ?? 'xl'];

  if (props.variant === 'interactive') {
    const disabled = props.disabled ?? false;
    return (
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={props.accessibilityLabel}
        accessibilityHint={props.accessibilityHint}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={props.onPress}
        className={cn(
          BASE_CLASSES,
          'border-outline-variant',
          padding,
          disabled && 'opacity-disabled',
          props.className,
        )}
      >
        {props.children}
      </PressableScale>
    );
  }

  const borderColor =
    props.variant === 'highlighted' ? 'border-primary-border' : 'border-outline-variant';

  return <View className={cn(BASE_CLASSES, borderColor, padding, props.className)}>{props.children}</View>;
}
