import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { AppStackScreenProps } from '@/navigation/types';
import { IconChevronRight } from '@/shared/components/Icons/Icons';
import LoadProblem from '@/shared/components/LoadProblem/LoadProblem';
import PageMessage from '@/shared/components/PageMessage/PageMessage';
import PageScreen from '@/shared/components/PageScreen/PageScreen';
import RowCard from '@/shared/components/RowCard/RowCard';
import Section from '@/shared/components/Section/Section';
import Tag from '@/shared/components/Tag/Tag';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Type } from '@/shared/constants/typography';

import FactsCard from '../components/FactsCard/FactsCard';
import { useRecordItem } from '../hooks/useRecord';
import type { ItemResult } from '../types';
import { LEVEL } from '../utils/colors';

/**
 * One thing in the record (an allergy, a visit, a condition, a lab or imaging report…): its facts,
 * a lab report's results, a report's conclusion, and where it came from. Read-only.
 */
export default function RecordItemScreen({ route, navigation }: AppStackScreenProps<'RecordItem'>) {
  const { data: item, loading, problem, retry, refresh } = useRecordItem(route.params.id, route.params.kind);

  return (
    <PageScreen title={item?.title ?? ''} onBack={navigation.goBack} onRefresh={refresh}>
      {loading ? (
        <PageMessage>Loading…</PageMessage>
      ) : !item ? (
        <LoadProblem problem={problem} fallback="We couldn’t find that item." onRetry={retry} />
      ) : (
        <>
          {item.providedBy ? (
            <View style={{ flexDirection: 'row' }}>
              <Tag tone="muted">{item.providedBy}</Tag>
            </View>
          ) : null}
          {item.facts.length ? <FactsCard rows={item.facts} /> : null}
          {item.results?.length ? (
            <Section title="Results">
              <RowCard>
                {item.results.map((r, i) => (
                  <ResultLine
                    key={`${r.name}-${i}`}
                    result={r}
                    onOpen={r.biomarkerId ? () => navigation.navigate('Biomarker', { id: r.biomarkerId! }) : undefined}
                  />
                ))}
              </RowCard>
            </Section>
          ) : null}
          {item.text ? (
            <Section title="Conclusion">
              <View style={styles.textCard}>
                <Text style={styles.text}>{item.text}</Text>
              </View>
            </Section>
          ) : null}
          {item.source ? (
            <Section title="Source">
              <FactsCard
                rows={[
                  { label: 'Source', value: item.source.name },
                  { label: 'Last updated', value: item.source.lastUpdated },
                ]}
              />
            </Section>
          ) : null}
        </>
      )}
    </PageScreen>
  );
}

/** One lab result: its standing's dot (none when ungraded), the name with the lab's flag and range, the value. */
function ResultLine({ result: r, onOpen }: { result: ItemResult; onOpen?: () => void }) {
  const sub = [r.flag, r.range ? `Range ${r.range}` : undefined].filter(Boolean).join(', ');
  return (
    <Pressable
      onPress={onOpen}
      disabled={!onOpen}
      accessibilityRole={onOpen ? 'button' : 'text'}
      accessibilityLabel={[r.name, r.value, sub].filter(Boolean).join(', ')}
      style={({ pressed }) => [styles.result, pressed && styles.pressed]}>
      <View style={[styles.dot, { backgroundColor: r.level ? LEVEL[r.level].mark : Colors.rule }]} />
      <View style={styles.words}>
        <Text style={Type.title}>{r.name}</Text>
        {sub ? <Text style={Type.label}>{sub}</Text> : null}
      </View>
      <Text style={[Type.captionStrong, styles.value]}>{r.value}</Text>
      {onOpen ? <IconChevronRight size={14} color={Colors.chevron} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  result: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
  pressed: { opacity: 0.6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  words: { flex: 1, gap: 2 },
  value: { fontSize: 12, lineHeight: 16, color: Colors.inkStrong, fontVariant: ['tabular-nums'] },
  text: { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 20, color: Colors.content },
  textCard: {
    backgroundColor: Colors.cardFill,
    borderRadius: 8,
    padding: 12,
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)',
  },
});
