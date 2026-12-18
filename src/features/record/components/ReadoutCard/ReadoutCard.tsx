import { Linking, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Type } from '@/shared/constants/typography';

import type { Biomarker } from '../../types';
import { LEVEL } from '../../utils/colors';
import { fullDate } from '../../utils/dates';
import { latestOf, takeawayOf, trendWords, valueOf } from '../../utils/format';
import { StatusBadge, TrendBadge } from '../LevelBadge/LevelBadge';
import RangeBar from '../RangeBar/RangeBar';
import ZoneBar from '../ZoneBar/ZoneBar';

type Props = {
  biomarker: Biomarker;
  /** The doctor and practice named when the result needs review. */
  doctor?: string;
  practice?: { name: string; phone: string };
};

/** Where the latest result sits: status and direction badges, the value, when and where it was taken, the change in words and the range bar. */
export default function ReadoutCard({ biomarker: b, doctor = 'Your doctor', practice }: Props) {
  const latest = latestOf(b);
  const zone = b.zones?.find((z) => z.below === undefined || latest.value < z.below) ?? b.zones?.[b.zones.length - 1];
  const takeaway = takeawayOf(b);
  const valueText = valueOf(latest);

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <View style={styles.badges}>
          <StatusBadge level={b.status} label={zone ? `${zone.name} range` : undefined} />
          <TrendBadge direction={b.direction} words={trendWords(b)} />
        </View>
        <View style={styles.figure} accessible accessibilityLabel={`Latest result, ${valueText} ${b.unit}. ${fullDate(latest.at)}, ${latest.source}.`}>
          <View style={styles.value}>
            <Text style={[styles.valueText, { color: LEVEL[b.status].text }]}>{valueText}</Text>
            <Text style={Type.label}>{b.unit}</Text>
          </View>
          <Text style={Type.label}>{`Latest, ${fullDate(latest.at)}, ${latest.source}`}</Text>
        </View>
      </View>

      <View style={styles.range}>
        {takeaway ? <Text style={styles.takeaway}>{takeaway}</Text> : null}
        {b.zones && zone ? (
          <ZoneBar zones={b.zones} value={latest.value} at={zone} status={b.status} />
        ) : b.target.low === undefined && b.target.high === undefined ? null : (
          <RangeBar value={latest.value} low={b.target.low} high={b.target.high} status={b.status} valueText={valueText} />
        )}
      </View>

      {b.needsReview ? (
        <View style={styles.review}>
          <Text style={[styles.reviewText, Type.label]}>{`${doctor} will review this result.`}</Text>
          {practice ? (
            <Text style={styles.call} onPress={() => Linking.openURL(`tel:${practice.phone}`)} accessibilityRole="link">
              {`Call ${practice.name}`}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 16,
    backgroundColor: Colors.cardFill,
    borderRadius: 8,
    padding: 12,
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)',
  },
  head: { gap: 8 },
  badges: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  figure: { gap: 4 },
  value: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  valueText: { fontFamily: FontFamily.medium, fontSize: 20, lineHeight: 28 },
  range: { gap: 12 },
  takeaway: { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 20, color: Colors.content },
  review: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.rule,
  },
  reviewText: { flex: 1 },
  call: { fontFamily: FontFamily.medium, fontSize: 12, color: Colors.inkPrimary },
});
