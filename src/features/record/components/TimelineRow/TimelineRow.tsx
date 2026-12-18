import type { ComponentType } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  IconCalendar,
  IconChevronDown,
  IconChevronRight,
  IconFlask,
  IconHeartPulse,
  IconPill,
  IconScan,
  IconStethoscope,
  IconSyringe,
} from '@/shared/components/Icons/Icons';
import { Colors } from '@/shared/constants/colors';
import { Type } from '@/shared/constants/typography';

import type { TimelineEntry, TimelineKind } from '../../types';
import { LEVEL } from '../../utils/colors';
import { dayInYear, spokenDate } from '../../utils/dates';

/** Each kind's glyph on the row's round teal tile, as the Record lists draw them. */
const ICONS: Record<TimelineKind, ComponentType<{ color: string; size?: number }>> = {
  labs: IconFlask,
  vitals: IconHeartPulse,
  medicines: IconPill,
  imaging: IconScan,
  visits: IconCalendar,
  procedures: IconStethoscope,
  immunizations: IconSyringe,
};

type Props = {
  entry: TimelineEntry;
  /** Labs and vitals: whether the day's results are shown. */
  expanded: boolean;
  onToggle: () => void;
  /** A visit, medicine, scan…: opens its page. */
  onOpen: () => void;
  /** One of the day's results: opens its biomarker (results without one don't open). */
  onOpenResult: (biomarkerId: string) => void;
};

/**
 * One event on the timeline: the kind's icon, the title, where it came from, and the day at the
 * right. A day of results says how many and how many are out of range, and opens in place to list
 * them, each one a tap from its biomarker. Anything else opens its own page.
 */
export default function TimelineRow({ entry, expanded, onToggle, onOpen, onOpenResult }: Props) {
  const Icon = ICONS[entry.kind];
  const results = entry.results ?? [];
  const opensResults = results.length > 0;
  const tappable = opensResults || !!entry.opens;
  const out = results.filter((r) => r.level === 'out').length;
  const summary = opensResults
    ? `${results.length} ${results.length === 1 ? 'result' : 'results'}${out ? `, ${out} out of range` : ''}`
    : undefined;
  const when = dayInYear(entry.date);

  return (
    <View>
      <Pressable
        onPress={opensResults ? onToggle : onOpen}
        disabled={!tappable}
        accessibilityRole="button"
        accessibilityState={opensResults ? { expanded } : undefined}
        accessibilityLabel={[entry.title, entry.detail, summary, spokenDate(entry.date)].filter(Boolean).join(', ')}
        accessibilityHint={opensResults ? (expanded ? 'Hides the results' : 'Shows the results') : undefined}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
        <View style={styles.tile}>
          <Icon size={16} color={Colors.primary} />
        </View>
        <View style={styles.body}>
          <Text style={Type.title}>{entry.title}</Text>
          {entry.detail ? <Text style={Type.label}>{entry.detail}</Text> : null}
          {summary ? (
            <View style={styles.summary}>
              {out ? <View style={[styles.dot, { backgroundColor: LEVEL.out.mark }]} /> : null}
              <Text style={[Type.captionStrong, { color: Colors.detail }]}>{summary}</Text>
            </View>
          ) : null}
        </View>
        <View style={styles.end}>
          {when ? <Text style={[Type.label, styles.when]}>{when}</Text> : null}
          {opensResults ? (
            <View style={expanded && styles.flipped}>
              <IconChevronDown size={16} color={Colors.chevron} />
            </View>
          ) : tappable ? (
            <IconChevronRight size={16} color={Colors.chevron} />
          ) : null}
        </View>
      </Pressable>

      {opensResults && expanded ? (
        <View style={styles.results}>
          {results.map((r, i) => {
            const id = r.biomarkerId;
            return (
              <Pressable
                key={`${r.name}-${i}`}
                onPress={id ? () => onOpenResult(id) : undefined}
                disabled={!id}
                accessibilityRole={id ? 'button' : 'text'}
                accessibilityLabel={`${r.name}, ${r.value}${r.level === 'out' ? ', out of range' : r.level === 'borderline' ? ', borderline' : ''}`}
                style={({ pressed }) => [styles.result, pressed && styles.pressed]}>
                <View style={[styles.dot, { backgroundColor: r.level ? LEVEL[r.level].mark : Colors.rule }]} />
                <Text style={[Type.label, styles.resultName]} numberOfLines={1}>
                  {r.name}
                </Text>
                <Text style={[Type.captionStrong, styles.resultValue]}>{r.value}</Text>
                {id ? <IconChevronRight size={14} color={Colors.chevron} /> : null}
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  pressed: { opacity: 0.6 },
  tile: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryTint,
    alignSelf: 'flex-start',
  },
  body: { flex: 1, gap: 4 },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  end: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingTop: 2 },
  when: { fontVariant: ['tabular-nums'] },
  flipped: { transform: [{ rotate: '180deg' }] },
  // Lined up under the title, past the icon tile (28 + 12).
  results: { marginLeft: 40, paddingBottom: 8 },
  result: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.rule,
  },
  resultName: { flex: 1, color: Colors.content },
  resultValue: { fontSize: 12, lineHeight: 16, color: Colors.inkStrong, fontVariant: ['tabular-nums'] },
});
