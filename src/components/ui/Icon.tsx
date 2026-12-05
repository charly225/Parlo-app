import { ICON_STROKE_WIDTH, withIconInterop, type LucideIcon } from '../icons';

export type IconProps = {
  icon: LucideIcon;
  /** Size in px. */
  size?: number;
  /** A NativeWind text color class, e.g. `text-primary`. */
  className?: string;
};

// Decorative icon: the parent pressable carries the accessibility label.
export function Icon({ icon, size = 20, className }: IconProps) {
  const Glyph = withIconInterop(icon);
  return <Glyph size={size} strokeWidth={ICON_STROKE_WIDTH} className={className} />;
}
