import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { AppStackScreenProps } from '@/navigation/types';
import ChipRow from '@/shared/components/ChipRow/ChipRow';
import LoadProblem from '@/shared/components/LoadProblem/LoadProblem';
import PageMessage from '@/shared/components/PageMessage/PageMessage';
import PageScreen from '@/shared/components/PageScreen/PageScreen';
import RowCard from '@/shared/components/RowCard/RowCard';
import { Type } from '@/shared/constants/typography';

import TimelineRow from '../components/TimelineRow/TimelineRow';
import { useTimeline } from '../hooks/useRecord';
import type { TimelineEntry, TimelineKind } from '../types';

/** The kinds' chips, in this order. Only kinds the record holds get one. */
const KINDS: { value: TimelineKind; label: string }[] = [
  { value: 'labs', label: 'Labs' },
  { value: 'vitals', label: 'Vitals' },
  { value: 'medicines', label: 'Medicines' },
  { value: 'imaging', label: 'Imaging' },
  { value: 'visits', label: 'Visits' },
  { value: 'procedures', label: 'Procedures' },
  { value: 'immunizations', label: 'Immunizations' },
];

type Filter = TimelineKind | 'all';

/** Entries in their years, keeping the order they came in (newest first). */
function byYear(entries: TimelineEntry[]) {
  const years: { year: string; entries: TimelineEntry[] }[] = [];
  for (const e of entries) {
    const year = e.date.slice(0, 4);
    const last = years[years.length - 1];
    if (last?.year === year) last.entries.push(e);
    else years.push({ year, entries: [e] });
  }
  return years;
}

/**
 * The chronological record (INLAY-452): everything that happened in the patient's record (labs,
 * vitals, medicines, imaging such as DEXA, visits, procedures, immunizations), newest first, in
 * years. Kind chips narrow it. A day of results opens in place; anything else opens its own page.
 * No design yet: built from the Record tab's parts and the prototype's timeline (lib/record.ts).
 */
export default function TimelineScreen({ navigation }: AppStackScreenProps<'Timeline'>) {
  const { data, loading, problem, retry, refresh } = useTimeline();
  const [filter, setFilter] = useState<Filter>('all');
  const [expanded, setExpanded] = useState<string[]>([]);

  const toggle = (id: string) =>
    setExpanded((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  const open = (entry: TimelineEntry) => {
    const target = entry.opens;
    if (!target) return;
    if (target.target === 'report') navigation.navigate('Report', { id: target.id });
    else if (target.target === 'medicine') navigation.navigate('Medicine', { id: target.id });
    else navigation.navigate('RecordItem', { id: target.id, kind: target.kind });
  };

  const chips = data
    ? [{ value: 'all' as Filter, label: 'All' }, ...KINDS.filter((k) => data.some((e) => e.kind === k.value))]
    : [];
  const shown = (data ?? []).filter((e) => filter === 'all' || e.kind === filter);

  return (
    <PageScreen title="Timeline" onBack={navigation.goBack} onRefresh={refresh}>
      {loading ? (
        <PageMessage>Loading…</PageMessage>
      ) : !data ? (
        <LoadProblem problem={problem} fallback="We couldn’t load your timeline." onRetry={retry} />
      ) : !data.length ? (
        <PageMessage>Nothing in your record yet.</PageMessage>
      ) : (
        <>
          <ChipRow label="Kind of record" options={chips} value={filter} onChange={setFilter} />
          {byYear(shown).map(({ year, entries }) => (
            <View key={year} style={styles.year}>
              <Text style={Type.sectionLabel} accessibilityRole="header">
                {year}
              </Text>
              <RowCard>
                {entries.map((e) => (
                  <TimelineRow
                    key={e.id}
                    entry={e}
                    expanded={expanded.includes(e.id)}
                    onToggle={() => toggle(e.id)}
                    onOpen={() => open(e)}
                    onOpenResult={(id) => navigation.navigate('Biomarker', { id })}
                  />
                ))}
              </RowCard>
            </View>
          ))}
        </>
      )}
    </PageScreen>
  );
}

const styles = StyleSheet.create({
  // The year, then its card, 8 apart.
  year: { gap: 8 },
});
