import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

import Appear from '@/shared/components/Appear/Appear';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';

import type { RecordSummary } from '../../types';
import { chipKinds, IMAGING_KEY, shareSlices, totalRecords } from '../../utils/recordShare';
import RecordCard from '../RecordCard/RecordCard';

/** The finished record in one panel: the total, one bar split by share, a legend and chips. */
export default function RecordShare({ summary }: { summary: RecordSummary }) {
  const total = totalRecords(summary.kinds);
  const slices = shareSlices(summary.kinds);
  const chips = chipKinds(summary.kinds);
  const grow = useGrow();

  return (
    <RecordCard>
      <View style={styles.head}>
        <CountUp to={total} />
        <Text style={styles.label}>records from {summary.providers.length} providers</Text>
      </View>

      {/* The bar fills from the left, each slice growing to its share. */}
      <View style={styles.bar}>
        {slices.map((s, i) => (
          <Animated.View
            key={s.label}
            style={{
              flexGrow: Animated.multiply(grow, s.count),
              backgroundColor: s.tone,
              marginLeft: i > 0 ? 2 : 0,
            }}
          />
        ))}
        <Animated.View style={{ flexGrow: Animated.multiply(Animated.subtract(1, grow), total) }} />
      </View>

      <View style={styles.legend}>
        {slices.map((s, i) => (
          <Appear key={s.label} delay={120 + i * 70} lift={6}>
            <View style={[styles.row, i > 0 && styles.rule]}>
              <View style={[styles.dot, { backgroundColor: s.tone }]} />
              <Text style={styles.rowLabel}>{s.label}</Text>
              <Text style={styles.label}>{Math.round((s.count / total) * 100)}%</Text>
              <Text style={styles.count}>{s.count}</Text>
            </View>
          </Appear>
        ))}
      </View>

      <View style={styles.chips}>
        {chips.map((k, i) => (
          <Appear key={k.key} delay={420 + i * 60} lift={6}>
            <View style={styles.chip}>
              <Text style={styles.chipText}>
                {k.label}
                <Text style={styles.chipCount}> {k.count}</Text>
              </Text>
            </View>
          </Appear>
        ))}
        {chips.some((k) => k.key === IMAGING_KEY) ? null : (
          <Appear delay={420 + chips.length * 60} lift={6}>
            <View style={[styles.chip, styles.chipDim]}>
              <Text style={[styles.chipText, styles.dimText]}>Imaging</Text>
            </View>
          </Appear>
        )}
      </View>
    </RecordCard>
  );
}

/** 0 to 1 once, on mount: drives the bar filling. */
function useGrow() {
  const still = useReducedMotion();
  const [grow] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (still) {
      grow.setValue(1);
      return;
    }
    const run = Animated.timing(grow, {
      toValue: 1,
      duration: 700,
      delay: 150,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false, // animates flex
    });
    run.start();
    return () => run.stop();
  }, [grow, still]);
  return grow;
}

/** The total counts up from 0 so the record seems to arrive. */
function CountUp({ to }: { to: number }) {
  const still = useReducedMotion();
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (still) return;
    const value = new Animated.Value(0);
    const id = value.addListener(({ value: v }) => setShown(Math.round(v)));
    const run = Animated.timing(value, {
      toValue: to,
      duration: 800,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    run.start();
    return () => {
      run.stop();
      value.removeListener(id);
    };
  }, [to, still]);

  return <Text style={styles.value}>{still ? to : shown}</Text>;
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  value: { fontFamily: FontFamily.semibold, fontSize: 20, lineHeight: 28, color: Colors.inkStrong },
  label: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 16, color: Colors.secondary },
  bar: { flexDirection: 'row', height: 8, borderRadius: 4, overflow: 'hidden', marginTop: 12 },
  legend: { marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10 },
  rule: { borderTopWidth: 0.8, borderTopColor: Colors.rule },
  dot: { width: 8, height: 8, borderRadius: 4 },
  rowLabel: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.detail,
  },
  count: {
    minWidth: 28,
    textAlign: 'right',
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.content,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: Colors.primaryTint,
  },
  chipDim: { backgroundColor: Colors.track },
  chipText: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 16, color: Colors.content },
  chipCount: { fontFamily: FontFamily.semibold },
  dimText: { color: Colors.tertiary },
});
