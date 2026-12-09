import { Children, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Type } from '@/shared/constants/typography';

type Props = {
  title: string;
  /** A red dot and words on the right, e.g. "4 overdue". */
  badge?: string;
  children: ReactNode;
};

/** One group of the list on a white card: its title inside, the rows split by rules. */
export default function ToDoCard({ title, badge, children }: Props) {
  const rows = Children.toArray(children).filter(Boolean);
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        {badge ? (
          <View style={styles.badge}>
            <View style={styles.dot} />
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        ) : null}
      </View>
      {rows.map((row, i) => (
        <View key={i} style={i > 0 && styles.rule}>
          {row}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 4,
    borderRadius: 16,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.trendEdge,
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)',
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 4,
  },
  title: { ...Type.section, color: Colors.detail, flexShrink: 1 },
  rule: { borderTopWidth: 1, borderTopColor: Colors.rule },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.high },
  badgeText: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 16, color: Colors.high },
});
