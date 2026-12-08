import type { ComponentType } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  IconCalendar,
  IconChevronRight,
  IconFile,
  IconFlask,
  IconPill,
} from '@/shared/components/Icons/Icons';
import Tag from '@/shared/components/Tag/Tag';
import { Colors } from '@/shared/constants/colors';
import { Type } from '@/shared/constants/typography';

import type { HomeRow, RowIcon } from '../../types';
import DateBlock from '../DateBlock/DateBlock';
import StatusMark from '../StatusMark/StatusMark';

const ICONS: Record<RowIcon, ComponentType<{ color: string; size?: number }>> = {
  calendar: IconCalendar,
  pill: IconPill,
  file: IconFile,
  flask: IconFlask,
};

type Props = {
  row: HomeRow;
  /** Shows a caret and makes the row a button. */
  chevron?: boolean;
  onPress?: () => void;
};

/** One line in a card: an icon (or a date), a title with an optional badge, the facts under it. */
export default function RecordRow({ row, chevron = true, onPress }: Props) {
  const Icon = ICONS[row.icon];
  const label = [row.title, row.tag?.label, row.meta, row.date && `${row.date.top} ${row.date.day}`]
    .filter(Boolean)
    .join(', ');

  const body = (
    <>
      {row.date ? (
        <DateBlock top={row.date.top} day={row.date.day} />
      ) : (
        <View style={styles.tile}>
          <Icon size={16} color={Colors.primary} />
        </View>
      )}
      <View style={styles.body}>
        {row.tag ? (
          <View style={styles.titleLine}>
            <Text style={Type.title}>{row.title}</Text>
            <Tag tone={row.tag.tone}>{row.tag.label}</Tag>
          </View>
        ) : (
          <Text style={Type.title} numberOfLines={2}>
            {row.title}
          </Text>
        )}
        {row.meta ? (
          <Text style={Type.label} numberOfLines={2}>
            {row.meta}
          </Text>
        ) : null}
      </View>
      {row.differs ? <StatusMark>Records differ</StatusMark> : null}
      {onPress && chevron ? <IconChevronRight size={16} color={Colors.chevron} /> : null}
    </>
  );

  if (!onPress) {
    return (
      <View style={styles.row} accessible accessibilityLabel={label}>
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
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  pressed: { opacity: 0.6 },
  // A round 28 tile holding a 16 icon.
  tile: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryTint,
  },
  body: { flex: 1, gap: 4 },
  titleLine: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: 8,
    rowGap: 4,
  },
});
