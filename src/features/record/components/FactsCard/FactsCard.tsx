import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

type Props = { rows: { label: string; value: string }[] };

/** Label and value rows on one card: the label muted on the left, the value on the right, split by hairlines. */
export default function FactsCard({ rows }: Props) {
  return (
    <View style={styles.card}>
      {rows.map((r, i) => (
        <View key={`${r.label}-${i}`} style={[styles.row, i < rows.length - 1 && styles.rule]}>
          <Text style={styles.label}>{r.label}</Text>
          <Text style={styles.value}>{r.value}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.cardFill,
    borderRadius: 8,
    paddingHorizontal: 12,
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)',
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, paddingVertical: 12 },
  rule: { borderBottomWidth: 1, borderBottomColor: Colors.rule },
  label: { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 20, color: Colors.detail },
  // A long value wraps within 60% of the row and never squeezes a short label.
  value: {
    flexShrink: 1,
    maxWidth: '60%',
    textAlign: 'right',
    fontFamily: FontFamily.medium,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.content,
  },
});
