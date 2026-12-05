import { cn } from '@/lib/cn';

import type { LucideIcon } from '../icons';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';

export type IconButtonProps = {
  icon: LucideIcon;
  /** Required: the button has no visible text. */
  accessibilityLabel: string;
  onPress: () => void;
  accessibilityHint?: string;
  /** 40 % opacity, no interaction. */
  disabled?: boolean;
};

// DESIGN.md §5 "Bouton icône": 40 px circle, surface-card, outline-variant border.
// hitSlop brings the touch target to 48 px.
export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  accessibilityHint,
  disabled = false,
}: IconButtonProps) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={4}
      className={cn(
        'h-10 w-10 items-center justify-center rounded-full border border-outline-variant bg-surface-card',
        disabled && 'opacity-disabled',
      )}
    >
      <Icon icon={icon} size={20} className="text-on-surface" />
    </PressableScale>
  );
}
