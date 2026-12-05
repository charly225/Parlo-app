import { View } from 'react-native';

import type { LucideIcon } from '../icons';
import { AppText } from './AppText';
import { Icon } from './Icon';

type NumericBadgeProps = {
  variant: 'numeric';
  icon: LucideIcon;
  value: number;
  /** Shown after the value, e.g. "jours". */
  unit?: string;
  iconTone?: 'terracotta' | 'primary';
  /** Defaults to "{value} {unit}". */
  accessibilityLabel?: string;
};

type StatusBadgeProps = {
  variant: 'status';
  label: string;
};

type DotBadgeProps = {
  variant: 'dot';
  /** Without a label, the dot is decorative and hidden from screen readers. */
  accessibilityLabel?: string;
};

export type BadgeProps = NumericBadgeProps | StatusBadgeProps | DotBadgeProps;
export type BadgeVariant = BadgeProps['variant'];

const ICON_TONE_CLASSES: Record<NonNullable<NumericBadgeProps['iconTone']>, string> = {
  terracotta: 'text-terracotta',
  primary: 'text-primary',
};

// DESIGN.md §5 "Badges & chips".
export function Badge(props: BadgeProps) {
  switch (props.variant) {
    case 'numeric': {
      const text = props.unit === undefined ? `${props.value}` : `${props.value} ${props.unit}`;
      return (
        <View
          accessible
          accessibilityLabel={props.accessibilityLabel ?? text}
          className="flex-row items-center gap-1 self-start rounded-full border border-outline-variant bg-surface-card px-3 py-1"
        >
          <Icon
            icon={props.icon}
            size={16}
            className={ICON_TONE_CLASSES[props.iconTone ?? 'terracotta']}
          />
          <AppText variant="label-md" tabularNums>
            {text}
          </AppText>
        </View>
      );
    }
    case 'status':
      return (
        <View className="self-start rounded-full bg-primary-container px-3 py-1">
          <AppText variant="label-md" tone="on-primary-container">
            {props.label}
          </AppText>
        </View>
      );
    case 'dot': {
      const labelled = props.accessibilityLabel !== undefined;
      return (
        <View
          accessible={labelled}
          accessibilityLabel={props.accessibilityLabel}
          importantForAccessibility={labelled ? 'yes' : 'no-hide-descendants'}
          className="h-2 w-2 rounded-full bg-primary"
        />
      );
    }
  }
}
