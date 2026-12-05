import { cssInterop } from 'nativewind';
import type { ReactNode } from 'react';
import {
  Pressable,
  type GestureResponderEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type ScalablePressableProps = Omit<PressableProps, 'style' | 'children'> & {
  /** Read by NativeWind only: resolved into `classStyle`. */
  className?: string;
  /** Styles resolved from `className` (set by cssInterop below). */
  classStyle?: StyleProp<ViewStyle>;
  /** Reanimated style handle. Must stay a separate array entry. */
  animatedStyle: ReturnType<typeof useAnimatedStyle>;
  children?: ReactNode;
};

/**
 * Never let NativeWind put className styles and a Reanimated style in the same
 * `style` prop: on native it merges them into one object (Object.assign), which
 * then carries the Reanimated `viewDescriptors` key, so Reanimated takes the
 * whole object for its animated handle and drops every className style.
 * className is therefore resolved into its own prop, and both styles reach the
 * animated component as separate entries of a style array.
 */
function ScalablePressable({ classStyle, animatedStyle, ...rest }: ScalablePressableProps) {
  return <AnimatedPressable {...rest} style={[classStyle, animatedStyle]} />;
}
cssInterop(ScalablePressable, { className: 'classStyle' });

// DESIGN.md §4.4, token `tap-feedback`: 120 ms, ease-out.
const TAP_FEEDBACK = { duration: 120, easing: Easing.out(Easing.quad) };

export type PressableScaleProps = Omit<PressableProps, 'style' | 'children'> & {
  className?: string;
  /** Scale applied while pressed. */
  pressedScale?: number;
  children?: ReactNode;
};

/**
 * Pressable that shrinks slightly while pressed. Every pressable of the UI kit
 * goes through it (see CLAUDE.md, "UI & design").
 */
export function PressableScale({
  pressedScale = 0.98,
  onPressIn,
  onPressOut,
  children,
  ...rest
}: PressableScaleProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  const handlePressIn = (event: GestureResponderEvent) => {
    scale.set(withTiming(pressedScale, TAP_FEEDBACK));
    onPressIn?.(event);
  };

  const handlePressOut = (event: GestureResponderEvent) => {
    scale.set(withTiming(1, TAP_FEEDBACK));
    onPressOut?.(event);
  };

  return (
    <ScalablePressable
      {...rest}
      animatedStyle={animatedStyle}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      {children}
    </ScalablePressable>
  );
}
