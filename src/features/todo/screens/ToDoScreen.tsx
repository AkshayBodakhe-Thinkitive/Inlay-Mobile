import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { AppScreenProps } from '@/navigation/types';
import ChipRow from '@/shared/components/ChipRow/ChipRow';
import { useTabBarClearance } from '@/shared/components/GlassTabBar/GlassTabBar';
import PageGround from '@/shared/components/PageGround/PageGround';
import LoadProblem from '@/shared/components/LoadProblem/LoadProblem';
import PageMessage from '@/shared/components/PageMessage/PageMessage';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { usePullToRefresh } from '@/shared/hooks/usePullToRefresh';

import ToDoCard from '../components/ToDoCard/ToDoCard';
import ToDoRow from '../components/ToDoRow/ToDoRow';
import { isUrgent, useToDo } from '../hooks/useToDo';
import type { ToDoItem } from '../types';

type Show = 'all' | 'overdue' | 'upcoming' | 'completed';

/**
 * The To do tab: everything open for the patient in one guided list (spec 17, "Today's To-Do").
 * Chips narrow it: Overdue shows only late items, Upcoming shows Upcoming and Booked, Completed
 * shows Done recently. An empty group is left out.
 */
export default function ToDoScreen({ navigation }: AppScreenProps<'ToDo'>) {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const { loading, failed, groups, openCount, urgent, problem, retry, refresh } = useToDo();
  const refreshControl = usePullToRefresh(refresh);
  const [show, setShow] = useState<Show>('all');

  const upcomingCount = groups.coming.length + groups.booked.length;
  const chips: { value: Show; label: string }[] = [
    { value: 'all', label: `All (${openCount})` },
    { value: 'overdue', label: `Overdue (${urgent.length})` },
    { value: 'upcoming', label: `Upcoming (${upcomingCount})` },
    { value: 'completed', label: 'Completed' },
  ];
  const all = show === 'all';

  // TODO: open the questionnaire, booking, care gap and visit pages once they exist.
  const act = (item: ToDoItem) => {
    if (item.action?.tel) void Linking.openURL(`tel:${item.action.tel}`);
    else if (item.kind === 'meds') navigation.navigate('Medications');
  };
  const open = (item: ToDoItem) => {
    if (item.kind === 'meds') navigation.navigate('Medications');
  };

  const row = (item: ToDoItem, withAction = false) => (
    <ToDoRow
      key={item.id}
      item={item}
      urgent={isUrgent(item)}
      onAction={withAction && item.action ? () => act(item) : undefined}
      onPress={() => open(item)}
    />
  );

  const empty =
    all && openCount === 0
      ? 'Nothing to do right now'
      : show === 'overdue' && urgent.length === 0
        ? 'Nothing overdue'
        : show === 'upcoming' && upcomingCount === 0
          ? 'Nothing coming up'
          : show === 'completed' && groups.done.length === 0
            ? 'Nothing completed yet'
            : undefined;

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.title} accessibilityRole="header">
          Today’s To-Do
        </Text>
      </View>

      <View style={styles.fill}>
        <PageGround />
        <ScrollView
          contentContainerStyle={[styles.body, { paddingBottom: clearance + 32 }]}
          showsVerticalScrollIndicator={false}
          refreshControl={refreshControl}>
          {loading ? (
            <PageMessage>Loading…</PageMessage>
          ) : failed ? (
            <LoadProblem problem={problem} fallback="We couldn’t load your to-dos." onRetry={retry} />
          ) : (
            <>
              {/* The chips only show when there is something open or done. */}
              {openCount + groups.done.length > 0 ? (
                <ChipRow label="Show" options={chips} value={show} onChange={setShow} tick={false} />
              ) : null}

              {empty ? <PageMessage>{empty}</PageMessage> : null}

              {show === 'overdue' && urgent.length > 0 ? (
                <ToDoCard title="Overdue">{urgent.map((i) => row(i, true))}</ToDoCard>
              ) : null}

              {all && groups.needs.length > 0 ? (
                <ToDoCard
                  title="Needs your attention"
                  badge={urgent.length > 0 ? `${urgent.length} overdue` : undefined}>
                  {groups.needs.map((i) => row(i, true))}
                </ToDoCard>
              ) : null}

              {(all || show === 'upcoming') && groups.coming.length > 0 ? (
                <ToDoCard title="Upcoming">{groups.coming.map((i) => row(i))}</ToDoCard>
              ) : null}

              {all && groups.visit.length > 0 ? (
                <ToDoCard title="For your next visit">{groups.visit.map((i) => row(i))}</ToDoCard>
              ) : null}

              {(all || show === 'upcoming') && groups.booked.length > 0 ? (
                <ToDoCard title="Booked">{groups.booked.map((i) => row(i))}</ToDoCard>
              ) : null}

              {(all || show === 'completed') && groups.done.length > 0 ? (
                <ToDoCard title="Done recently">{groups.done.map((i) => row(i))}</ToDoCard>
              ) : null}
            </>
          )}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  fill: { flex: 1 },
  header: {
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.rule,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  title: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    fontFamily: FontFamily.medium,
    fontSize: 18,
    lineHeight: 26,
    color: Colors.content,
  },
  // The signed-in page gutter (16); the column stays 420 wide on a large screen.
  body: {
    width: '100%',
    maxWidth: 420 + 32,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 20,
  },
});
