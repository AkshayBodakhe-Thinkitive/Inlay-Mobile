import { StyleSheet, Text, View } from 'react-native';

import { IconTrendDown, IconTrendUp, IconArrowRight } from '@/shared/components/Icons/Icons';
import { Colors } from '@/shared/constants/colors';
import { Type } from '@/shared/constants/typography';

import type { Level } from '../../types';
import { LEVEL } from '../../utils/colors';

const WORD: Record<Level, string> = { out: 'Out of range', borderline: 'Borderline', in: 'In range', none: 'Not graded' };

/** The result's standing: a mark and a word on a faint tint of its colour. */
export function StatusBadge({ level, label }: { level: Level; label?: string }) {
  const c = LEVEL[level];
  return (
    <View style={[styles.status, { backgroundColor: `${c.mark}1A`, borderColor: `${c.mark}4D` }]}>
      {/* A ring for borderline, a dot otherwise, so colour isn't the only signal. */}
      <View style={level === 'borderline' ? [styles.ring, { borderColor: c.mark }] : [styles.dot, { backgroundColor: c.mark }]} />
      <Text style={[Type.captionStrong, { color: c.text }]}>{label ?? WORD[level]}</Text>
    </View>
  );
}

/** The direction badge: a teal arrow and word. A fact, never a status colour. */
export function TrendBadge({ direction, words }: { direction: 'up' | 'down' | 'steady'; words: string }) {
  return (
    <View style={styles.trend}>
      {direction === 'up' ? (
        <IconTrendUp color={Colors.primaryText} />
      ) : direction === 'down' ? (
        <IconTrendDown color={Colors.primaryText} />
      ) : (
        <IconArrowRight size={12} color={Colors.primaryText} />
      )}
      <Text style={[Type.captionStrong, { color: Colors.inkPrimary }]}>{words}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingLeft: 8,
    paddingRight: 10,
    paddingVertical: 4,
    borderRadius: 16,
    borderWidth: 1,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  ring: { width: 8, height: 8, borderRadius: 4, borderWidth: 1.8 },
  trend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingLeft: 6,
    paddingRight: 8,
    paddingVertical: 4,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(33, 80, 89, 0.04)',
    backgroundColor: '#F9FBFB',
  },
});
