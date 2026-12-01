import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { Colors } from '@/shared/constants/colors';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';

/** The bar glides to each new value rather than jumping; a lighter band leads the solid one. */
export default function BuildProgress({ percent, label }: { percent: number; label: string }) {
  const still = useReducedMotion();
  const [value] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (still) {
      value.setValue(percent);
      return;
    }
    Animated.timing(value, {
      toValue: percent,
      duration: 500,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false, // animates width
    }).start();
  }, [percent, value, still]);

  const width = value.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] });
  const ahead = value.interpolate({ inputRange: [0, 100], outputRange: ['10%', '100%'] });

  return (
    <View
      style={styles.track}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: percent }}>
      <Animated.View style={[styles.bar, styles.barAhead, { width: ahead }]} />
      <Animated.View style={[styles.bar, { width }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.track,
    overflow: 'hidden',
    marginTop: 12,
  },
  bar: {
    position: 'absolute',
    left: 0,
    top: 0,
    height: '100%',
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  barAhead: { backgroundColor: Colors.tealMid },
});
