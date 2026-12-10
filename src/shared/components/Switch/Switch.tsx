import { Pressable, StyleSheet, View } from 'react-native';

import { Colors } from '@/shared/constants/colors';

type Props = {
  value: boolean;
  onChange: (on: boolean) => void;
  /** What it turns on: "Face ID to open the app". */
  label: string;
};

/** The design's switch: a 36 by 20 track, teal when on and light grey when off, with a white knob. */
export default function Switch({ value, onChange, label }: Props) {
  return (
    <Pressable
      onPress={() => onChange(!value)}
      hitSlop={10}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      style={[styles.track, value && styles.trackOn]}>
      <View style={[styles.knob, value && styles.knobOn]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: { width: 36, height: 20, borderRadius: 10, padding: 2, backgroundColor: Colors.slate },
  trackOn: { backgroundColor: Colors.primary },
  knob: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.background,
    boxShadow: '0 1px 3px rgba(16, 24, 40, 0.1), 0 1px 2px rgba(16, 24, 40, 0.06)',
  },
  knobOn: { transform: [{ translateX: 16 }] },
});
