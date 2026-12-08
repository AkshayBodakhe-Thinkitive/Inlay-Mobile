import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { IconCheck } from '@/shared/components/Icons/Icons';
import { Colors } from '@/shared/constants/colors';
import { Type } from '@/shared/constants/typography';

export type Choice<T extends string> = { value: T; label: string };

/** A filter chip: a white pill with a hairline, teal-edged on its tint with a check once chosen. */
export function Chip({
  label,
  selected,
  onPress,
  tick = true,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  tick?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      style={({ pressed }) => [styles.chip, selected && styles.chipOn, pressed && styles.pressed]}>
      {selected && tick ? <IconCheck size={14} color={Colors.primary} /> : null}
      <Text style={[Type.label, styles.text, selected && styles.textOn]}>{label}</Text>
    </Pressable>
  );
}

type Props<T extends string> = {
  options: Choice<T>[];
  value?: T;
  onChange: (value: T) => void;
  /** Wraps onto more lines inside a card, instead of scrolling sideways to the screen's edges. */
  wrap?: boolean;
  label?: string;
  tick?: boolean;
};

/** Chips in a row. One is chosen at a time, so each announces itself as a radio button in a group. */
export default function ChipRow<T extends string>({ options, value, onChange, wrap, label, tick }: Props<T>) {
  const chips = options.map((o) => (
    <Chip key={o.value} label={o.label} selected={o.value === value} onPress={() => onChange(o.value)} tick={tick} />
  ));
  if (wrap) {
    return (
      <View style={styles.wrap} accessibilityRole="radiogroup" accessibilityLabel={label}>
        {chips}
      </View>
    );
  }
  return (
    // Bleeds to the screen's edges: the page gutter is 16.
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.bleed}
      contentContainerStyle={styles.row}
      accessibilityRole="radiogroup"
      accessibilityLabel={label}>
      {chips}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  bleed: { marginHorizontal: -16 },
  row: { gap: 8, paddingHorizontal: 16 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 12, columnGap: 10 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 28,
    paddingHorizontal: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DFDFE4',
    backgroundColor: Colors.background,
  },
  chipOn: { borderColor: Colors.primaryHalo, backgroundColor: Colors.primaryTint },
  pressed: { opacity: 0.85 },
  text: { color: Colors.content },
  textOn: { color: Colors.inkPrimary },
});
