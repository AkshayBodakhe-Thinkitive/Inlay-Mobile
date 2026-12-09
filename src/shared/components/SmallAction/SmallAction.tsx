import { Pressable, StyleSheet, Text } from 'react-native';

import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

type Props = {
  label: string;
  onPress: () => void;
  /** Says what it acts on: "Start: Sleep questions". */
  accessibilityLabel?: string;
};

/** A row's one small tinted action ("Start", "Book", "Call"), level with the row's title. */
export default function SmallAction({ label, onPress, accessibilityLabel }: Props) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={({ pressed }) => [styles.pill, pressed && styles.pressed]}>
      <Text style={styles.text}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.primaryEdge,
    backgroundColor: Colors.primaryTint,
  },
  pressed: { backgroundColor: Colors.primaryTintPressed },
  text: { fontFamily: FontFamily.medium, fontSize: 13, lineHeight: 18, color: Colors.inkPrimary },
});
