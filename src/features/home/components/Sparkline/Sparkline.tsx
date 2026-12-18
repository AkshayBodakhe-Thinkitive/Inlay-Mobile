import { useId } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Mask, Path, Rect, Stop } from 'react-native-svg';

import { Colors } from '@/shared/constants/colors';

import type { TrendPoint } from '../../types';

const EDGE = 6;
const YELLOW = [0xe2, 0xa4, 0x00];
const RED = [0xe5, 0x48, 0x4d];

const mix = (a: number[], b: number[], k: number) =>
  `#${a
    .map((v, i) =>
      Math.round(v + (b[i] - v) * k)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;

/** A result's colour on a yellow-to-red scale: yellow at the edge of its range, red well beyond it. */
export const severityColor = (severity: number) => mix(YELLOW, RED, Math.min(Math.max(severity, 0), 1));

const GREEN = [0x34, 0xa8, 0x62];

/** A point's colour: green in range, otherwise yellow shading to red. */
export const pointTone = (p: TrendPoint) =>
  p.level === 'none' ? Colors.muted : p.level === 'in' ? mix(GREEN, GREEN, 0) : severityColor(p.severity);

type Props = { series: TrendPoint[]; width: number; height?: number };

/**
 * The line through the last results, smooth, with a soft area under it that fades to the page.
 * Each result keeps its own status colour, so a run that worsens turns from yellow to red; the
 * latest result is a filled dot and the ones before it are rings.
 */
export default function Sparkline({ series, width: w, height: h = 56 }: Props) {
  const gid = `spark${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  if (series.length < 2 || w <= 0) return <View style={{ width: w, height: h }} />;

  const values = series.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(max - min, 1e-6);
  const y = (v: number) => h - EDGE - ((v - min) / span) * (h - EDGE * 2);
  const x = (i: number) => EDGE + (i * (w - EDGE * 2)) / (series.length - 1);
  const xy = series.map((p, i) => [x(i), y(p.value)] as const);

  // A smooth line that never overshoots a result: each bend's handles sit level with its ends.
  const line = xy
    .map(([px, py], i) => {
      if (!i) return `M${px} ${py}`;
      const [ax, ay] = xy[i - 1];
      const mid = (ax + px) / 2;
      return `C${mid} ${ay} ${mid} ${py} ${px} ${py}`;
    })
    .join(' ');
  const last = xy.length - 1;
  const area = `${line} L${xy[last][0]} ${h} L${xy[0][0]} ${h} Z`;
  const xs = xy.map(([px]) => px);
  const from = xs[0];
  const run = Math.max(xs[last] - from, 1);
  const paint = `url(#${gid}-line)`;

  return (
    <View
      style={{ width: w, height: h }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      <Svg width={w} height={h}>
        <Defs>
          <LinearGradient id={`${gid}-line`} gradientUnits="userSpaceOnUse" x1={xs[0]} y1="0" x2={xs[last] + 0.01} y2="0">
            {series.map((p, i) => (
              <Stop key={i} offset={(xs[i] - from) / run} stopColor={pointTone(p)} />
            ))}
          </LinearGradient>
          <LinearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.4} />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
          </LinearGradient>
          <Mask id={`${gid}-mask`} maskUnits="userSpaceOnUse" x={0} y={0} width={w} height={h}>
            <Path d={area} fill={`url(#${gid})`} />
          </Mask>
        </Defs>
        <Rect x={0} y={0} width={w} height={h} fill={paint} mask={`url(#${gid}-mask)`} />
        <Path d={line} stroke={paint} strokeWidth={1.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {xy.map(([px, py], i) => {
          const c = pointTone(series[i]);
          return (
            <Circle
              key={i}
              cx={px}
              cy={py}
              r={i === last ? 3.4 : 2.6}
              fill={i === last ? c : '#FFFFFF'}
              stroke={c}
              strokeWidth={1.2}
            />
          );
        })}
      </Svg>
    </View>
  );
}
