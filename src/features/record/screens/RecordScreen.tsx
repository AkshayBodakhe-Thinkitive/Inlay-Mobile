import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { AppScreenProps } from '@/navigation/types';
import ChipRow from '@/shared/components/ChipRow/ChipRow';
import { useTabBarClearance } from '@/shared/components/GlassTabBar/GlassTabBar';
import { IconClock, IconPlus } from '@/shared/components/Icons/Icons';
import PageGround from '@/shared/components/PageGround/PageGround';
import FormError from '@/shared/components/FormError/FormError';
import LoadProblem from '@/shared/components/LoadProblem/LoadProblem';
import PageMessage from '@/shared/components/PageMessage/PageMessage';
import RowCard from '@/shared/components/RowCard/RowCard';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Type } from '@/shared/constants/typography';
import { usePullToRefresh } from '@/shared/hooks/usePullToRefresh';

import MedicinesView from '../components/MedicinesView/MedicinesView';
import RecordItemRow from '../components/RecordItemRow/RecordItemRow';
import ResultRow from '../components/ResultRow/ResultRow';
import { useMedications } from '../hooks/useMedicines';
import { useBiomarkers, useRecordCategories, useRecordItems, useRefreshRecord } from '../hooks/useRecord';
import type { RecordCategory } from '../services/recordService';
import type { RecordKind } from '../types';

type Category = RecordCategory['key'];
type Navigation = AppScreenProps<'Record'>['navigation'];

const TITLES: Record<RecordKind, string> = {
  tests: 'Tests and orders',
  conditions: 'Conditions',
  visits: 'Visits',
  allergies: 'Allergies',
  immunizations: 'Immunizations',
  procedures: 'Procedures',
};

/** The Record tab: every part of the record one tap away, on category chips. */
export default function RecordScreen({ navigation }: AppScreenProps<'Record'>) {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const { data: categories } = useRecordCategories();
  const refreshControl = usePullToRefresh(useRefreshRecord());
  const [category, setCategory] = useState<Category>('biomarkers');

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.headerInner}>
          <Text style={styles.title} accessibilityRole="header">
            Record
          </Text>
          <View style={styles.actions}>
            {/* Not in the Record design: the chronological record (INLAY-452) has no design yet. */}
            <Pressable
              onPress={() => navigation.navigate('Timeline')}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityHint="Everything in your record by date, newest first"
              style={({ pressed }) => [styles.add, pressed && styles.pressed]}>
              <IconClock size={18} color={Colors.primaryText} />
              <Text style={styles.addText}>Timeline</Text>
            </Pressable>
            {/* TODO: "Add to your record" opens the add sheet (Milestone 2, INLAY-458 to 461). */}
            <Pressable onPress={() => {}} hitSlop={10} accessibilityRole="button" style={({ pressed }) => [styles.add, pressed && styles.pressed]}>
              <IconPlus size={18} color={Colors.primaryText} />
              <Text style={styles.addText}>Add to your record</Text>
            </Pressable>
          </View>
        </View>
      </View>

      <View style={styles.fill}>
        <PageGround />
        <View style={styles.pinned}>
          {categories ? (
            <ChipRow
              label="Part of your record"
              options={categories.map((c) => ({ value: c.key, label: c.label }))}
              value={category}
              onChange={setCategory}
            />
          ) : null}
        </View>
        <ScrollView
          contentContainerStyle={[styles.body, { paddingBottom: clearance + 32 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={refreshControl}>
          {category === 'biomarkers' ? (
            <Biomarkers navigation={navigation} />
          ) : category === 'medicines' ? (
            <Medicines navigation={navigation} />
          ) : (
            <Items key={category} kind={category} navigation={navigation} />
          )}
        </ScrollView>
      </View>
    </View>
  );
}

/** "Biomarkers and results": body-system chips to narrow it, then every result, out of range first. */
function Biomarkers({ navigation }: { navigation: Navigation }) {
  const { data, loading, problem, retry } = useBiomarkers();
  const [system, setSystem] = useState('all');
  if (loading) return <PageMessage>Loading…</PageMessage>;
  if (!data) return <LoadProblem problem={problem} fallback="We couldn’t load your results." onRetry={retry} />;

  // Only the body systems the record holds, in order.
  const systems = data.groups.filter((g) => data.items.some((b) => b.group === g.key));
  const chips = [{ value: 'all', label: 'All' }, ...systems.map((g) => ({ value: g.key as string, label: g.label }))];
  const rows = data.items.filter((b) => system === 'all' || b.group === system);

  return (
    <View style={styles.section}>
      <Text style={Type.section} accessibilityRole="header">
        Biomarkers and results
      </Text>
      <ChipRow label="Body system" options={chips} value={system} onChange={setSystem} />
      <RowCard>
        {rows.map((b) => (
          <ResultRow key={b.id} biomarker={b} onPress={() => navigation.navigate('Biomarker', { id: b.id })} />
        ))}
      </RowCard>
    </View>
  );
}

function Medicines({ navigation }: { navigation: Navigation }) {
  const { items, needs, loading, answer, saveError, problem, retry } = useMedications();
  return (
    <View style={styles.section}>
      <Text style={Type.section} accessibilityRole="header">
        Medicines
      </Text>
      {loading ? (
        <PageMessage>Loading…</PageMessage>
      ) : !items ? (
        <LoadProblem problem={problem} fallback="We couldn’t load your medicines." onRetry={retry} />
      ) : (
        <>
          <FormError message={saveError} />
          <MedicinesView
            items={items}
            needs={needs}
            onAnswer={(id, a) => void answer(id, a)}
            onOpen={(m) => navigation.navigate('Medicine', { id: m.id })}
          />
        </>
      )}
    </View>
  );
}

function Items({ kind, navigation }: { kind: RecordKind; navigation: Navigation }) {
  const { data: items, loading, failed, problem, retry } = useRecordItems(kind);
  return (
    <View style={styles.section}>
      <Text style={Type.section} accessibilityRole="header">
        {TITLES[kind]}
      </Text>
      {loading ? (
        <PageMessage>Loading…</PageMessage>
      ) : failed ? (
        <LoadProblem problem={problem} fallback="We couldn’t load this list." onRetry={retry} />
      ) : !items?.length ? (
        <PageMessage>Nothing here yet.</PageMessage>
      ) : (
        <RowCard>
          {items.map((item) => (
            <RecordItemRow
              key={item.id}
              item={item}
              onPress={() =>
                item.reportId
                  ? navigation.navigate('Report', { id: item.reportId })
                  : navigation.navigate('RecordItem', { id: item.id, kind: item.detailKind })
              }
            />
          ))}
        </RowCard>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  fill: { flex: 1 },
  pressed: { opacity: 0.7 },
  header: {
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.rule,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  headerInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  title: { fontFamily: FontFamily.medium, fontSize: 18, lineHeight: 26, color: Colors.content },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  add: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  addText: { fontFamily: FontFamily.medium, fontSize: 14, lineHeight: 20, color: Colors.inkPrimary },
  pinned: { paddingHorizontal: 16, paddingTop: 16 },
  body: {
    width: '100%',
    maxWidth: 420 + 32,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 20,
  },
  // The heading, its chips and the list, 12 apart.
  section: { gap: 12 },
});
