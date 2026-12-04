import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';

import { IconArrowDown, IconArrowUp } from '@/shared/components/Icons/Icons';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

import type { Trend } from '../../types';
import Sparkline, { severityColor } from '../Sparkline/Sparkline';

/** The status colours for an out-of-range result: its word, and the dot beside it. */
const OUT = { edge: '#D9363E', fill: '#E94A52' };

/** A sparkline that fills the width it is given. */
function WideSparkline({ trend }: { trend: Trend }) {
  const [w, setW] = useState(0);
  const onLayout = (e: LayoutChangeEvent) => {
    const width = Math.round(e.nativeEvent.layout.width);
    setW((old) => (old === width ? old : width));
  };
  return (
    <View style={styles.wide} onLayout={onLayout}>
      {w > 0 ? <Sparkline series={trend.series} width={w} height={56} /> : null}
    </View>
  );
}

type CardProps = { trend: Trend; onPress?: () => void };

/** The card: name, value and sparkline over the status in words. */
function TrendCard({ trend, onPress }: CardProps) {
  const latest = trend.series[trend.series.length - 1];
  const Arrow = trend.direction === 'down' ? IconArrowDown : IconArrowUp;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={`${trend.name}, ${trend.value} ${trend.unit}, ${trend.statusWord}`}
      accessibilityHint={onPress ? 'Opens details' : undefined}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.words}>
        <Text style={styles.name} numberOfLines={1}>
          {trend.name}
        </Text>
        <View style={styles.valueRow}>
          <Text style={styles.value}>{trend.value}</Text>
          {trend.unit ? (
            <Text style={styles.unit} numberOfLines={1}>
              {trend.unit}
            </Text>
          ) : null}
          <Arrow size={14} color={severityColor(latest.severity)} />
        </View>
      </View>
      <WideSparkline trend={trend} />
      <View style={styles.statusRow}>
        <View style={styles.dot} />
        <Text style={styles.statusText} numberOfLines={1}>
          {trend.statusWord}
        </Text>
      </View>
    </Pressable>
  );
}

type Props = { trends: Trend[]; onOpen?: (trend: Trend) => void };

/** The cards, two to a row, 12 apart; an odd last card keeps its half. */
export default function TrendGrid({ trends, onOpen }: Props) {
  const rows: Trend[][] = [];
  for (let i = 0; i < trends.length; i += 2) rows.push(trends.slice(i, i + 2));

  return (
    <View style={styles.list}>
      {rows.map((row) => (
        <View key={row.map((t) => t.id).join(':')} style={styles.gridRow}>
          {row.map((t) => (
            <View key={t.id} style={styles.cell}>
              <TrendCard trend={t} onPress={onOpen ? () => onOpen(t) : undefined} />
            </View>
          ))}
          {row.length === 1 ? <View style={styles.cell} /> : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12 },
  pressed: { opacity: 0.8 },
  gridRow: { flexDirection: 'row', gap: 12, alignItems: 'stretch' },
  cell: { flex: 1 },
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.trendEdge,
    padding: 12,
    gap: 12,
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)',
  },
  wide: { height: 56 },
  words: { gap: 4, minWidth: 0 },
  name: { fontFamily: FontFamily.medium, fontSize: 14, lineHeight: 20, color: Colors.detail },
  valueRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  value: {
    fontFamily: FontFamily.semibold,
    fontSize: 18,
    lineHeight: 24,
    color: Colors.inkStrong,
    fontVariant: ['tabular-nums'],
  },
  unit: {
    flexShrink: 1,
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.secondary,
  },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: OUT.fill },
  statusText: { fontFamily: FontFamily.medium, fontSize: 12, lineHeight: 16, color: OUT.edge },
});
