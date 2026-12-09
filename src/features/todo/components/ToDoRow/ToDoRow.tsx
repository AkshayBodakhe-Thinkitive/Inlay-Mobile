import { Fragment, type ComponentType } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  IconCalendarCheck,
  IconChevronRight,
  IconFile,
  IconFlask,
  IconPill,
  IconStethoscope,
} from '@/shared/components/Icons/Icons';
import SmallAction from '@/shared/components/SmallAction/SmallAction';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

import type { ToDoIcon, ToDoItem } from '../../types';

const ICONS: Record<ToDoIcon, ComponentType<{ color: string; size?: number }>> = {
  file: IconFile,
  flask: IconFlask,
  calendar: IconCalendarCheck,
  pill: IconPill,
  stethoscope: IconStethoscope,
};

type Props = {
  item: ToDoItem;
  /** Red tile: a late test or medicines to check. */
  urgent?: boolean;
  /** The row's one small action pill. */
  onAction?: () => void;
  /** Opens the item's page: the row becomes a button, with a chevron when there is no pill. */
  onPress?: () => void;
};

/**
 * One To do row: a round tile (or a date block for something on a day), the title, then
 * "Due <day>" in red for a late test or the facts split by dots, and an action pill or a chevron.
 */
export default function ToDoRow({ item, urgent, onAction, onPress }: Props) {
  const Icon = ICONS[item.icon];
  // "After urgent care on Jun 3. Reminder 2 of 3" reads as two facts.
  const facts = item.overdue ? [] : (item.meta ?? '').split(/\. +/).filter(Boolean);
  const due = item.overdue ? `Due ${item.overdue.due}` : undefined;
  const action = onAction ? item.action : undefined;
  const label = [item.title, item.overdue ? 'Overdue' : undefined, due, ...facts].filter(Boolean).join(', ');

  const body = (
    <>
      {item.date ? (
        <View style={styles.date} accessible={false}>
          <Text style={styles.month}>{item.date.month}</Text>
          <Text style={styles.day}>{item.date.day}</Text>
        </View>
      ) : (
        <View style={[styles.tile, urgent && styles.tileUrgent]}>
          <Icon size={20} color={urgent ? Colors.high : Colors.primary} />
        </View>
      )}
      <View style={styles.words}>
        <Text style={styles.title}>{item.title}</Text>
        {due ? <Text style={styles.late}>{due}</Text> : null}
        {facts.length > 0 ? (
          <Text style={styles.fact}>
            {facts.map((f, i) => (
              <Fragment key={i}>
                {i > 0 ? <Text style={styles.factDot}>{' • '}</Text> : null}
                {f}
              </Fragment>
            ))}
          </Text>
        ) : null}
      </View>
      {action && onAction ? (
        <SmallAction label={action.label} onPress={onAction} accessibilityLabel={`${action.label}: ${item.title}`} />
      ) : onPress ? (
        <IconChevronRight size={16} color={Colors.chevron} />
      ) : null}
    </>
  );

  if (!onPress) {
    return (
      <View style={styles.row} accessible={!action} accessibilityLabel={action ? undefined : label}>
        {body}
      </View>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14 },
  pressed: { opacity: 0.7 },
  tile: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryTint,
  },
  tileUrgent: { backgroundColor: Colors.highTint },
  date: {
    width: 44,
    height: 52,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryTint,
  },
  month: { fontFamily: FontFamily.medium, fontSize: 12, lineHeight: 16, color: Colors.primary },
  day: {
    fontFamily: FontFamily.semibold,
    fontSize: 18,
    lineHeight: 22,
    color: Colors.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
  words: { flex: 1, gap: 2 },
  title: { fontFamily: FontFamily.medium, fontSize: 15, lineHeight: 21, color: Colors.inkStrong },
  late: { fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 18, color: Colors.high },
  fact: { fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 18, color: Colors.secondary },
  factDot: { color: Colors.chevron },
});
