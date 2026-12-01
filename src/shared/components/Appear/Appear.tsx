import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, Platform, View, type StyleProp, type ViewStyle } from 'react-native';

import { useReducedMotion } from '@/shared/hooks/useReducedMotion';

const native = Platform.OS !== 'web';

type Props = {
  delay?: number;
  /** Points it rises from while fading in. */
  lift?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/** Fades and lifts its children in once, on mount. Remount it (change its `key`) to play again. */
export default function Appear({ delay = 0, lift = 8, style, children }: Props) {
  const still = useReducedMotion();
  const [t] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const run = Animated.timing(t, {
      toValue: 1,
      duration: 320,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: native,
    });
    run.start();
    return () => run.stop();
  }, [t, delay]);

  if (still) return <View style={style}>{children}</View>;
  const translateY = t.interpolate({ inputRange: [0, 1], outputRange: [lift, 0] });
  return (
    <Animated.View style={[style, { opacity: t, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}
