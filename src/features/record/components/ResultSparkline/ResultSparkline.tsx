import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Mask, Path, Rect, Stop } from 'react-native-svg';

import type { ResultPoint } from '../../types';
import { pointColor } from '../../utils/colors';

const W = 72;
const H = 52;
const REACH = 4;

/**
 * The small line in a result row: the last five results, smooth, a soft area under it that fades
 * out, and the latest as a ringed dot. Each result keeps its own status colour, so a run that
 * worsens turns from green or yellow to red.
 */
export default function ResultSparkline({ results, minChange }: { results: ResultPoint[]; minChange?: number }) {
  const gid = `rs${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  // Only results measured the usual way are joined by the line.
  const pts = results.filter((p) => p.method !== 'home_kit').slice(-5);
  if (pts.length < 2) return <View style={styles.box} />;

  const values = pts.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  // A change smaller than counts as moving stays a ripple rather than filling the plot.
  const step = minChange ?? Math.abs((min + max) / 2) * 0.05;
  const span = Math.max(max - min, step * 2, 1e-6);
  const lo = (min + max) / 2 - span / 2;
  const y = (v: number) => H - 6 - ((v - lo) / span) * (H - 6 - REACH * 2);
  const x = (i: number) => REACH + (i * (W - 2 * REACH)) / (pts.length - 1);
  const xy = pts.map((p, i) => [x(i), y(p.value)] as const);

  // A smooth line that never overshoots a result: each bend's handles sit level with its ends.
  const line =
    xy
      .map(([px, py], i) => {
        if (!i) return `M0 ${py} L${px} ${py}`;
        const [ax, ay] = xy[i - 1];
        const mid = (ax + px) / 2;
        return `C${mid} ${ay} ${mid} ${py} ${px} ${py}`;
      })
      .join(' ') + ` L${W} ${xy[xy.length - 1][1]}`;
  const area = `${line} L${W} ${H} L0 ${H} Z`;
  const last = xy.length - 1;
  const xs = xy.map(([px]) => px);
  const stroke = `url(#${gid}-line)`;
  const tone = pointColor(pts[last].level, pts[last].severity);

  return (
    <View style={styles.box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={W} height={H}>
        <Defs>
          <LinearGradient id={`${gid}-line`} gradientUnits="userSpaceOnUse" x1={xs[0]} y1="0" x2={xs[last] + 0.01} y2="0">
            {pts.map((p, i) => (
              <Stop
                key={i}
                offset={(xs[i] - xs[0]) / Math.max(xs[last] - xs[0], 1)}
                stopColor={pointColor(p.level, p.severity)}
              />
            ))}
          </LinearGradient>
          <LinearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.5} />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
          </LinearGradient>
          <Mask id={`${gid}-mask`} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
            <Path d={area} fill={`url(#${gid})`} />
          </Mask>
        </Defs>
        <Rect x={0} y={0} width={W} height={H} fill={stroke} mask={`url(#${gid}-mask)`} />
        <Path d={line} stroke={stroke} strokeWidth={1.8} fill="none" />
        <Circle cx={xy[last][0]} cy={xy[last][1]} r={4.2} fill="#FFFFFF" stroke={tone} strokeWidth={0.754} strokeOpacity={0.2} />
        <Circle cx={xy[last][0]} cy={xy[last][1]} r={2.4} fill={tone} stroke={tone} strokeWidth={0.754} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({ box: { width: W, height: H } });
