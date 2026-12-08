import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Type } from '@/shared/constants/typography';

import type { Level, Zone } from '../../types';
import { LEVEL } from '../../utils/colors';

const FILLS = [Colors.targetZone, Colors.zoneBorderline, Colors.zoneOut];
const LEVELS: Level[] = ['in', 'borderline', 'out'];

type Props = { zones: Zone[]; value: number; at: Zone; status: Level };

/**
 * A marker with clinical ranges (HbA1c): one bar in a segment for each, equal widths, the result's
 * ring inside the one it falls in, and each range's name and limits under its segment.
 */
export default function ZoneBar({ zones, value, at, status }: Props) {
  const i = zones.indexOf(at);
  // Each segment spans its limits; the open ends take the width of the nearest closed range.
  const limits = zones.map((z) => z.below).filter((v): v is number => v !== undefined);
  const step = limits.length > 1 ? limits[1] - limits[0] : 1;
  const lo = i === 0 ? limits[0] - step : limits[i - 1];
  const hi = at.below ?? lo + step;
  const within = Math.min(Math.max((value - lo) / (hi - lo), 0.04), 0.96);
  const left = `${((i + within) / zones.length) * 100}%` as const;
  const tone = LEVEL[status].mark;

  return (
    <View
      style={styles.zones}
      accessible
      accessibilityLabel={`${zones.map((z) => `${z.name}, ${z.range}`).join('. ')}. Yours is in ${at.name.toLowerCase()}.`}>
      <View style={styles.track}>
        {zones.map((z, k) => (
          <View
            key={z.name}
            style={[
              styles.fill,
              k === 0 && styles.start,
              k === zones.length - 1 && styles.end,
              { backgroundColor: FILLS[Math.min(k, FILLS.length - 1)] },
            ]}
          />
        ))}
        <View style={[styles.mark, { left, borderColor: tone }]} />
      </View>
      <View style={styles.names}>
        {zones.map((z, k) => {
          const align = k === 0 ? 'left' : k === zones.length - 1 ? 'right' : 'center';
          return (
            <Text
              key={z.name}
              style={[
                Type.label,
                styles.name,
                { textAlign: align, color: LEVEL[LEVELS[Math.min(k, LEVELS.length - 1)]].text },
                z === at && { fontFamily: FontFamily.semibold },
              ]}>
              {`${z.name}\n${z.range}`}
            </Text>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  zones: { gap: 12, paddingTop: 4 },
  track: { flexDirection: 'row', height: 6 },
  fill: { flex: 1, height: 6 },
  start: { borderTopLeftRadius: 3, borderBottomLeftRadius: 3 },
  end: { borderTopRightRadius: 3, borderBottomRightRadius: 3 },
  mark: {
    position: 'absolute',
    top: -6,
    width: 18,
    height: 18,
    marginLeft: -9,
    borderRadius: 9,
    borderWidth: 3,
    backgroundColor: Colors.background,
  },
  names: { flexDirection: 'row', gap: 4 },
  name: { flex: 1 },
});
