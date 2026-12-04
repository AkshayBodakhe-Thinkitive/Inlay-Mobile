import { Children, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/shared/constants/colors';
import { Type } from '@/shared/constants/typography';

type Props = {
  children: ReactNode;
  /** A last quiet line at a row's height, under a rule. */
  footnote?: string;
};

/** Rows on one white card, split by hairlines. */
export default function RowCard({ children, footnote }: Props) {
  const rows = Children.toArray(children).filter(Boolean);
  return (
    <View style={styles.card}>
      {rows.map((row, i) => (
        <View key={i} style={(i < rows.length - 1 || !!footnote) && styles.rule}>
          {row}
        </View>
      ))}
      {footnote ? <Text style={[Type.label, styles.footnote]}>{footnote}</Text> : null}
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
  rule: { borderBottomWidth: 1, borderBottomColor: Colors.rule },
  footnote: { paddingVertical: 12 },
});
