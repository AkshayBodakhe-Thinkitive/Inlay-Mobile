import type { ComponentType } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  IconAlert,
  IconCalendar,
  IconChevronRight,
  IconFlask,
  IconHeartPulse,
  IconStethoscope,
  IconSyringe,
} from '@/shared/components/Icons/Icons';
import { Colors } from '@/shared/constants/colors';
import { Type } from '@/shared/constants/typography';

import type { RecordItem, RecordKind } from '../../types';

/** Each section's glyph on the row's round teal tile. */
const ICONS: Record<RecordKind, ComponentType<{ color: string; size?: number }>> = {
  visits: IconCalendar,
  conditions: IconHeartPulse,
  allergies: IconAlert,
  immunizations: IconSyringe,
  procedures: IconStethoscope,
  tests: IconFlask,
};

/** One item in a section of the record: an icon on its round tile, the title, any caution, the facts, and a caret. */
export default function RecordItemRow({ item, onPress }: { item: RecordItem; onPress: () => void }) {
  const Icon = ICONS[item.kind];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[item.title, item.caution, item.meta].filter(Boolean).join(', ')}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.tile}>
        <Icon size={16} color={Colors.primary} />
      </View>
      <View style={styles.body}>
        <Text style={Type.title}>{item.title}</Text>
        {item.caution ? (
          <View style={styles.caution}>
            <View style={styles.ring} />
            <Text style={[Type.captionStrong, { color: Colors.detail }]}>{item.caution}</Text>
          </View>
        ) : null}
        {item.meta ? <Text style={Type.label}>{item.meta}</Text> : null}
      </View>
      <IconChevronRight size={16} color={Colors.chevron} />
    </Pressable>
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
  },
  body: { flex: 1, gap: 4 },
  caution: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ring: { width: 8, height: 8, borderRadius: 4, borderWidth: 1.8, borderColor: Colors.borderlineMark },
});
