import { useId, useState } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Line, Mask, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Type } from '@/shared/constants/typography';

import type { Biomarker } from '../../types';
import { pointColor } from '../../utils/colors';
import { monthYear, timeOf } from '../../utils/dates';
import { valueOf, withUnit } from '../../utils/format';
import { timeScale, valueDomain } from '../../utils/range';

const H = 150;
const Y_TOP = 14;
const Y_BOTTOM = H - 6;

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

/**
 * Each result's value sits over its mark; a mark too close to the last label's turns its value
 * under the mark, and near the top it goes under.
 */
function placeLabels(xy: (readonly [number, number])[], texts: string[], width: number) {
  const out: { x: number; y: number; text: string }[] = [];
  let lastX = -Infinity;
  let lastUnder = true;
  for (let i = 0; i < xy.length; i++) {
    const [x, y] = xy[i];
    const close: boolean = x - lastX < 26;
    const under: boolean = y < 26 || (close && !lastUnder);
    lastX = x;
    lastUnder = under;
    out.push({ x: clamp(x, 14, width - 14), y: under ? y + 17 : y - 9, text: texts[i] });
  }
  return out;
}

/**
 * A smooth curve through the points that never overshoots one (monotone cubic interpolation), so a
 * run that only rises is drawn only rising.
 */
function monotone(xy: (readonly [number, number])[]) {
  const n = xy.length;
  if (n < 2) return '';
  const f = (v: number) => v.toFixed(1);
  if (n === 2) return `M${f(xy[0][0])} ${f(xy[0][1])} L${f(xy[1][0])} ${f(xy[1][1])}`;
  const dx: number[] = [];
  const m: number[] = [];
  for (let k = 0; k < n - 1; k++) {
    dx.push(xy[k + 1][0] - xy[k][0] || 1e-6);
    m.push((xy[k + 1][1] - xy[k][1]) / dx[k]);
  }
  const t: number[] = [m[0]];
  for (let k = 1; k < n - 1; k++) t.push(m[k - 1] * m[k] <= 0 ? 0 : (m[k - 1] + m[k]) / 2);
  t.push(m[n - 2]);
  for (let k = 0; k < n - 1; k++) {
    if (m[k] === 0) {
      t[k] = 0;
      t[k + 1] = 0;
      continue;
    }
    const a = t[k] / m[k];
    const b = t[k + 1] / m[k];
    const s = a * a + b * b;
    if (s > 9) {
      const tau = 3 / Math.sqrt(s);
      t[k] = tau * a * m[k];
      t[k + 1] = tau * b * m[k];
    }
  }
  let d = `M${f(xy[0][0])} ${f(xy[0][1])}`;
  for (let k = 0; k < n - 1; k++) {
    const h = dx[k] / 3;
    d += ` C${f(xy[k][0] + h)} ${f(xy[k][1] + t[k] * h)} ${f(xy[k + 1][0] - h)} ${f(xy[k + 1][1] - t[k + 1] * h)} ${f(xy[k + 1][0])} ${f(xy[k + 1][1])}`;
  }
  return d;
}

/**
 * How a result has moved, to scale in time: a soft curve through the comparable results, its
 * colour following each result's standing, every result a ring with its value over it, the latest
 * ringed and bold, and the first and latest dates under the plot. Results measured another way
 * (a home kit) are hollow grey rings and never joined.
 */
export default function OverTimeChart({ biomarker: b }: { biomarker: Biomarker }) {
  const gid = `ot${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [W, setW] = useState(300);
  const onLayout = (e: LayoutChangeEvent) => setW(Math.round(e.nativeEvent.layout.width) || 300);

  const results = b.results;
  const n = results.length;
  const latestIdx = n - 1;
  const [d0, d1] = valueDomain(results.map((r) => r.value), b.target.low, b.target.high);
  const y = (v: number) => Y_TOP + (1 - (v - d0) / (d1 - d0)) * (Y_BOTTOM - Y_TOP);
  const xs = timeScale(results.map((r) => timeOf(r.at)), 12, W - 14, 12);
  const xy = results.map((r, i) => [xs[i], y(r.value)] as const);

  const joined = results.map((_, i) => i).filter((i) => results[i].method !== 'home_kit');
  const joinedXY = joined.map((i) => xy[i]);
  const drawn = joined.length > 1;
  const curve = drawn ? monotone(joinedXY) : '';
  const wash = drawn
    ? `${curve} L ${joinedXY[joinedXY.length - 1][0].toFixed(1)} ${H} L ${joinedXY[0][0].toFixed(1)} ${H} Z`
    : '';

  const latest = results[latestIdx];
  const [mx, my] = xy[latestIdx];
  const tone = latest.method === 'home_kit' ? Colors.chartOther : pointColor(latest.level, latest.severity);

  const labels = placeLabels(
    xy,
    results.map((r) => valueOf(r)),
    W,
  );

  const stroke = `url(#${gid}-line)`;
  const first = joinedXY[0];
  const lastJoined = joinedXY[joinedXY.length - 1];

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Text style={[Type.title, { color: Colors.detail }]} accessibilityRole="header">
          Over time
        </Text>
        <Text style={Type.label}>{n === 1 ? '1 result' : `${n} results`}</Text>
      </View>

      <View style={styles.readout}>
        <Text style={Type.label} numberOfLines={2}>
          {`Latest, ${monthYear(latest.at)}, ${latest.source}`}
        </Text>
        <Text style={styles.readoutValue}>
          {valueOf(latest)}
          {b.unit ? <Text style={styles.readoutUnit}>{` ${b.unit}`}</Text> : null}
        </Text>
      </View>

      <View style={styles.plotWrap}>
        <View onLayout={onLayout} style={{ height: H }} accessible accessibilityLabel={`${b.name}, ${n === 1 ? '1 result' : `${n} results`} over time. Latest ${withUnit(valueOf(latest), b.unit)}.`}>
          <Svg width={W} height={H}>
            <Defs>
              <LinearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.38} />
                <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
              </LinearGradient>
              {drawn ? (
                <Mask id={`${gid}-mask`} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
                  <Path d={wash} fill={`url(#${gid})`} />
                </Mask>
              ) : null}
              {drawn ? (
                <LinearGradient id={`${gid}-line`} gradientUnits="userSpaceOnUse" x1={first[0]} y1="0" x2={lastJoined[0] + 0.01} y2="0">
                  {joined.map((i) => (
                    <Stop
                      key={i}
                      offset={(xy[i][0] - first[0]) / Math.max(lastJoined[0] - first[0], 1)}
                      stopColor={pointColor(results[i].level, results[i].severity)}
                    />
                  ))}
                </LinearGradient>
              ) : null}
            </Defs>
            {/* The plot's axes: a left edge and a baseline. */}
            <Line x1={0.5} y1={0} x2={0.5} y2={H - 0.5} stroke="#EAECF0" strokeWidth={1} />
            <Line x1={0} y1={H - 0.5} x2={W} y2={H - 0.5} stroke="#EAECF0" strokeWidth={1} />
            {drawn ? <Rect x={0} y={0} width={W} height={H} fill={stroke} mask={`url(#${gid}-mask)`} /> : null}
            {drawn ? <Path d={curve} stroke={stroke} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
            {results.map((r, i) =>
              i === latestIdx ? null : r.method === 'home_kit' ? (
                <Circle key={i} cx={xs[i]} cy={xy[i][1]} r={3.5} fill={Colors.background} stroke={Colors.chartOther} strokeWidth={1.5} />
              ) : (
                <Circle key={i} cx={xs[i]} cy={xy[i][1]} r={3.5} fill={Colors.background} stroke={pointColor(r.level, r.severity)} strokeWidth={1.8} />
              ),
            )}
            <Circle cx={mx} cy={my} r={9.1} fill="none" stroke={tone} strokeOpacity={0.2} strokeWidth={2.1} />
            <Circle cx={mx} cy={my} r={4.5} fill={Colors.background} stroke={tone} strokeWidth={2.1} />
            {labels.map((l, i) => (
              <SvgText
                key={`h${i}`}
                x={l.x}
                y={l.y}
                textAnchor="middle"
                fontSize={11}
                fontFamily={i === latestIdx ? FontFamily.semibold : FontFamily.regular}
                fill={i === latestIdx ? Colors.content : Colors.secondary}
                stroke="#FFFFFF"
                strokeWidth={3}
                strokeLinejoin="round">
                {l.text}
              </SvgText>
            ))}
            {labels.map((l, i) => (
              <SvgText
                key={`v${i}`}
                x={l.x}
                y={l.y}
                textAnchor="middle"
                fontSize={11}
                fontFamily={i === latestIdx ? FontFamily.semibold : FontFamily.regular}
                fill={i === latestIdx ? Colors.content : Colors.secondary}>
                {l.text}
              </SvgText>
            ))}
          </Svg>
        </View>
        <View style={styles.dates}>
          <Text style={Type.label}>{monthYear(results[0].at)}</Text>
          {n > 1 ? <Text style={Type.label}>{monthYear(latest.at)}</Text> : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // The chart card: white with a hairline, 16 inside, 16 between parts.
  card: {
    gap: 16,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DFDFE4',
    backgroundColor: Colors.background,
  },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  readout: { gap: 4 },
  readoutValue: {
    fontFamily: FontFamily.semibold,
    fontSize: 20,
    lineHeight: 28,
    color: Colors.inkStrong,
    fontVariant: ['tabular-nums'],
  },
  readoutUnit: { fontFamily: FontFamily.regular, fontSize: 14, color: Colors.secondary },
  plotWrap: { gap: 8 },
  dates: { flexDirection: 'row', justifyContent: 'space-between' },
});
