import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { IconChevronRight } from '@/shared/components/Icons/Icons';
import { Colors } from '@/shared/constants/colors';
import { Type } from '@/shared/constants/typography';

type Props = {
  /** A 16 icon, drawn on the round tinted tile. */
  icon: ReactNode;
  title: string;
  /** The line under the title. */
  meta?: string;
  /** What sits on the right: a switch, an action or a tag. */
  right?: ReactNode;
  /** Makes the row a button, with a chevron unless `chevron` is false. */
  onPress?: () => void;
  chevron?: boolean;
  accessibilityLabel?: string;
};

/** A row on a settings card (Profile, Access): a tile, the title and its line, and a right side. */
export default function SettingsRow({
  icon,
  title,
  meta,
  right,
  onPress,
  chevron = true,
  accessibilityLabel,
}: Props) {
  const body = (
    <>
      <View style={styles.tile}>{icon}</View>
      <View style={styles.words}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        {meta ? (
          <Text style={Type.label} numberOfLines={2}>
            {meta}
          </Text>
        ) : null}
      </View>
      {right}
      {onPress && chevron ? <IconChevronRight size={16} color={Colors.chevron} /> : null}
    </>
  );

  if (!onPress) return <View style={styles.row}>{body}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? [title, meta].filter(Boolean).join(', ')}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
  pressed: { opacity: 0.7 },
  tile: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryTint,
  },
  words: { flex: 1, gap: 2 },
  title: { ...Type.title, color: Colors.detail },
});
