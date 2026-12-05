import { cssInterop } from 'nativewind';
import type { ReactNode } from 'react';
import { Pressable, type GestureResponderEvent, type PressableProps } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
cssInterop(AnimatedPressable, { className: 'style' });

// DESIGN.md §4.4, token `tap-feedback`: 120 ms, ease-out.
const TAP_FEEDBACK = { duration: 120, easing: Easing.out(Easing.quad) };

export type PressableScaleProps = Omit<PressableProps, 'style' | 'children'> & {
  className?: string;
  /** Scale applied while pressed. */
  pressedScale?: number;
  children?: ReactNode;
};

/** Pressable that shrinks slightly while pressed. Internal building block of the UI kit. */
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
    <AnimatedPressable
      {...rest}
      style={animatedStyle}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      {children}
    </AnimatedPressable>
  );
}
