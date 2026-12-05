import { Bookmark, Mic, TrendingUp, User, type LucideIcon } from 'lucide-react-native';
import { cssInterop } from 'nativewind';

// Lucide icons take their color from the `color` prop. Registering them with
// cssInterop maps a NativeWind text color class (e.g. `text-primary`) to that
// prop, so components never need a hex value.
const registeredIcons = new WeakSet<LucideIcon>();

/** Registers a Lucide icon with NativeWind once, then returns it unchanged. */
export function withIconInterop(icon: LucideIcon): LucideIcon {
  if (!registeredIcons.has(icon)) {
    cssInterop(icon, {
      className: {
        target: 'style',
        nativeStyleToProp: { color: true },
      },
    });
    registeredIcons.add(icon);
  }
  return icon;
}

const icons = { Bookmark, Mic, TrendingUp, User } satisfies Record<string, LucideIcon>;

for (const icon of Object.values(icons)) {
  withIconInterop(icon);
}

// DESIGN.md §4.4: outline icons with a 1.75 stroke.
export const ICON_STROKE_WIDTH = 1.75;

export { Bookmark, Mic, TrendingUp, User };
export type { LucideIcon };
