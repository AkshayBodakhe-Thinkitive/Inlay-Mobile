import { Pressable, StyleSheet, Text, View } from 'react-native';

import { IconArrowDownRight, IconArrowUpRight, IconChevronRight } from '@/shared/components/Icons/Icons';
import Tag from '@/shared/components/Tag/Tag';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Type } from '@/shared/constants/typography';

import type { Biomarker } from '../../types';
import { LEVEL } from '../../utils/colors';
import { monthYear } from '../../utils/dates';
import { latestOf, valueOf } from '../../utils/format';
import ResultSparkline from '../ResultSparkline/ResultSparkline';

/** One result in the Record list: its name and latest value, a small chart, its status and date. Opens the result's page. */
export default function ResultRow({ biomarker: b, onPress }: { biomarker: Biomarker; onPress?: () => void }) {
  const latest = latestOf(b);
  const Arrow = b.side === 'below' ? IconArrowDownRight : IconArrowUpRight;
  const unit = b.unit ? `${b.unit === '%' ? '' : ' '}${b.unit}` : '';

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={`${b.name}, ${valueOf(latest)} ${b.unit}, ${b.statusWord}, ${monthYear(latest.at)}`}
      accessibilityHint="Opens details"
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.body}>
        <Text style={[Type.title, styles.name]} numberOfLines={2}>
          {b.name}
        </Text>
        <View style={styles.valueLine}>
          <Text style={styles.value}>
            {valueOf(latest)}
            {unit ? <Text style={styles.unit}>{unit}</Text> : null}
          </Text>
          {b.status === 'out' || b.status === 'borderline' ? (
            <View style={styles.arrow}>
              <Arrow size={16} color={LEVEL[b.status].mark} />
            </View>
          ) : null}
        </View>
      </View>
      <ResultSparkline results={b.results} minChange={b.minChange} />
      <View style={styles.status}>
        <Tag tone={b.status === 'in' ? 'ok' : b.status === 'none' ? 'muted' : 'clay'}>{b.statusWord}</Tag>
        <Text style={styles.date} numberOfLines={1}>
          {monthYear(latest.at)}
        </Text>
      </View>
      {onPress ? <IconChevronRight size={16} color={Colors.chevron} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  pressed: { opacity: 0.6 },
  body: { flex: 1, minWidth: 0 },
  name: { color: Colors.content, flexShrink: 1 },
  valueLine: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 2 },
  value: {
    flexShrink: 1,
    fontFamily: FontFamily.semibold,
    fontSize: 20,
    lineHeight: 26,
    color: Colors.inkStrong,
    fontVariant: ['tabular-nums'],
  },
  unit: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 16, color: Colors.secondary },
  arrow: { alignSelf: 'center' },
  status: { alignItems: 'flex-start', gap: 4, minWidth: 84 },
  date: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 16, color: Colors.tertiary },
});
