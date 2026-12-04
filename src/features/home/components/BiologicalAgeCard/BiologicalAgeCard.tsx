import { Pressable, StyleSheet, Text, View } from 'react-native';

import { IconChevronRight } from '@/shared/components/Icons/Icons';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

type Props = {
  calendar: number;
  biological: number;
  /** How many numbers drive most of the gap. */
  drivers: number;
  onPress?: () => void;
};

const WORDS = ['No', 'One', 'Two', 'Three', 'Four'] as const;
const years = (n: number) => `${n} ${n === 1 ? 'year' : 'years'}`;

/** The card's sentence: how far off the patient is, and what accounts for it. */
function lede(calendar: number, gap: number, drivers: number) {
  if (gap > 0) {
    const n = Math.min(drivers, 4);
    const driven =
      n > 0
        ? ` ${WORDS[n]} ${n === 1 ? 'number drives' : 'numbers drive'} most of it, and ${
            n === 1 ? 'it is' : 'all are'
          } movable.`
        : '';
    return `Your body tests older than your ${years(calendar)}.${driven}`;
  }
  return gap < 0
    ? `Your body tests younger than your ${years(calendar)}.`
    : `Your body tests the same as your ${years(calendar)}.`;
}

/** The teal card: the biological age, how far off it is, and one plain sentence. */
export default function BiologicalAgeCard({ calendar, biological, drivers, onPress }: Props) {
  const gap = biological - calendar;
  const older = gap > 0;
  const sentence = lede(calendar, gap, drivers);
  const label = `Biological age ${biological}${gap !== 0 ? `, ${years(Math.abs(gap))} ${older ? 'older' : 'younger'}` : ''}. ${sentence}`;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint="Opens what is driving it"
      android_ripple={{ color: 'rgba(255,255,255,0.2)' }}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.number}>
        <Text style={styles.cap}>Biological</Text>
        <Text style={styles.value} maxFontSizeMultiplier={1.2}>
          {biological}
        </Text>
      </View>
      <View style={styles.divider} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden />
      <View style={styles.text}>
        {gap !== 0 ? (
          <View style={styles.pill}>
            <Text style={styles.pillText}>
              {years(Math.abs(gap))} {older ? 'older' : 'younger'}
            </Text>
          </View>
        ) : null}
        <Text style={styles.lede}>{sentence}</Text>
      </View>
      <View style={styles.caret} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <IconChevronRight size={16} color={Colors.onPrimary} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    minHeight: 68,
    borderRadius: 8,
    backgroundColor: Colors.primary,
  },
  pressed: { opacity: 0.9 },
  number: { gap: 2 },
  divider: {
    alignSelf: 'stretch',
    width: StyleSheet.hairlineWidth * 2,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  cap: { fontFamily: FontFamily.medium, fontSize: 10, lineHeight: 14, color: Colors.onPrimary },
  value: {
    fontFamily: FontFamily.semibold,
    fontSize: 44,
    lineHeight: 48,
    color: Colors.onPrimary,
    fontVariant: ['tabular-nums'],
  },
  // The right side stays narrower than the card leaves it, so the sentence sits balanced.
  text: { flex: 1, maxWidth: 232, gap: 8, alignItems: 'flex-start', paddingRight: 8 },
  caret: { marginLeft: 'auto' },
  pill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: Colors.high,
  },
  pillText: { fontFamily: FontFamily.medium, fontSize: 11, lineHeight: 16, color: Colors.onPrimary },
  lede: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 17, color: Colors.onPrimary },
});
