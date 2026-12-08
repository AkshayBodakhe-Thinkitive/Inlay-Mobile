import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/shared/constants/colors';
import { Type } from '@/shared/constants/typography';

type Props<T extends string> = {
  options: { value: T; label: string }[];
  value?: T;
  onChange: (value: T) => void;
  label: string;
};

/** One choice from a list of rows on a card, each with a radio mark, as a sheet picks a payment method. */
export default function RadioRows<T extends string>({ options, value, onChange, label }: Props<T>) {
  return (
    <View style={styles.card} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            style={({ pressed }) => [styles.row, i < options.length - 1 && styles.rule, pressed && styles.pressed]}>
            <Text style={[Type.title, styles.label]}>{o.label}</Text>
            <View style={[styles.radio, on && styles.radioOn]}>{on ? <View style={styles.dot} /> : null}</View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.trendEdge,
    paddingHorizontal: 12,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 48, paddingVertical: 12 },
  rule: { borderBottomWidth: 1, borderBottomColor: Colors.rule },
  pressed: { opacity: 0.7 },
  label: { flex: 1 },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#C9CED6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: Colors.primary },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary },
});
