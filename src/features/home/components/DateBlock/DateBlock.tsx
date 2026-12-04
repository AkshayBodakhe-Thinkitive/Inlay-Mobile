import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Type } from '@/shared/constants/typography';

/** A calendar block for a dated row, in place of an icon: the month (or weekday) over the day. */
export default function DateBlock({ top, day }: { top: string; day: string }) {
  return (
    <View style={styles.block} accessible accessibilityLabel={`${top} ${day}`}>
      <Text style={[Type.caption, { color: Colors.detail }]}>{top}</Text>
      <Text style={styles.day}>{day}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    width: 32,
    height: 40,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    gap: 2,
    backgroundColor: Colors.primaryTint,
  },
  day: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    lineHeight: 17,
    color: Colors.inkPrimary,
    fontVariant: ['tabular-nums'],
  },
});
