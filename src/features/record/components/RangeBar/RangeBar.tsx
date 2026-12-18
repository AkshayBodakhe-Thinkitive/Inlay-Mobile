import { useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';

import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

import type { Level } from '../../types';
import { LEVEL } from '../../utils/colors';
import { rangeDomain } from '../../utils/range';

const H = 56;
const TH = 8;
const CY = 28;
const TY = CY - TH / 2;

/** A segment of the track with round ends only on the outer sides. */
function segment(x0: number, x1: number, roundLeft: boolean, roundRight: boolean) {
  const a = roundLeft ? x0 : x0 + 1;
  const b = roundRight ? x1 : x1 - 1;
  if (b - a < 1) return '';
  const r = Math.min(TH / 2, (b - a) / 2);
  const rl = roundLeft ? r : 0;
  const rr = roundRight ? r : 0;
  const right = rr ? `A ${rr} ${rr} 0 0 1 ${(b - rr).toFixed(2)} ${TY + TH}` : `L ${b.toFixed(2)} ${TY + TH}`;
  const left = rl ? `A ${rl} ${rl} 0 0 1 ${(a + rl).toFixed(2)} ${TY}` : `L ${a.toFixed(2)} ${TY}`;
  return `M ${(a + rl).toFixed(2)} ${TY} L ${(b - rr).toFixed(2)} ${TY} ${right} L ${(a + rl).toFixed(2)} ${TY + TH} ${left} Z`;
}

const textWidth = (t: string) => t.length * 6.6;
const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

type Props = {
  value: number;
  low?: number;
  high?: number;
  status: Level;
  /** The value as shown over the marker. */
  valueText: string;
  /** Edge labels. */
  format?: (v: number) => string;
};

/**
 * Where today's value sits against its range: an 8pt track in zones with gaps, only the range
 * coloured, the value as a marker with a white collar, the range's edges under the track.
 */
export default function RangeBar({ value, low, high, status, valueText, format = (v) => String(v) }: Props) {
  const [W, setW] = useState(313);
  const onLayout = (e: LayoutChangeEvent) => setW(Math.round(e.nativeEvent.layout.width) || 313);

  const [d0, d1] = rangeDomain(low, high, value);
  const x = (v: number) => 1 + ((v - d0) / (d1 - d0)) * (W - 2);
  const tone = LEVEL[status].mark;

  const a = low !== undefined ? x(low) : undefined;
  const b = high !== undefined ? x(high) : undefined;
  const beyond = status === 'in' || status === 'none' ? Colors.track : status === 'borderline' ? Colors.zoneBorderline : Colors.zoneOut;
  const zones: { from: number; to: number; fill: string }[] = [];
  if (a !== undefined) zones.push({ from: 0, to: a, fill: value < (low ?? -Infinity) ? beyond : Colors.track });
  zones.push({ from: a ?? 0, to: b ?? W, fill: Colors.targetZone });
  if (b !== undefined) zones.push({ from: b, to: W, fill: value > (high ?? Infinity) ? beyond : Colors.track });

  const mx = clamp(x(value), 9, W - 9);
  // Edge labels share the track; two edges closer than 28 keep the one nearer the value.
  let edges = [low, high].filter((v): v is number => v !== undefined).map((v) => ({ v, x: x(v), text: format(v) }));
  if (edges.length === 2 && Math.abs(edges[0].x - edges[1].x) < 28) {
    edges = [edges.reduce((p, e) => (Math.abs(e.v - value) < Math.abs(p.v - value) ? e : p))];
  }
  const placed = edges.map((e) => ({ ...e, at: clamp(e.x, textWidth(e.text) / 2, W - textWidth(e.text) / 2) }));
  const from = a ?? 0;
  const to = b ?? W;
  const mid = (from + to) / 2;
  const word = to - from >= 72 && placed.every((e) => Math.abs(e.at - mid) >= textWidth(e.text) / 2 + textWidth('Range') / 2 + 8);
  const valueAt = clamp(mx, textWidth(valueText) / 2, W - textWidth(valueText) / 2);

  return (
    <View onLayout={onLayout} style={{ height: H }} accessible accessibilityRole="image" accessibilityLabel={`${valueText}. Range ${low ?? ''} ${high ?? ''}`}>
      <Svg width={W} height={H}>
        {zones.map((z, i) => (
          <Path key={i} d={segment(z.from, z.to, i === 0, i === zones.length - 1)} fill={z.fill} />
        ))}
        <Circle cx={mx} cy={CY + 1} r={9} fill="#101828" opacity={0.1} />
        <Circle cx={mx} cy={CY} r={8.5} fill={Colors.background} />
        {status === 'borderline' ? (
          <Circle cx={mx} cy={CY} r={5} fill={Colors.background} stroke={tone} strokeWidth={2.75} />
        ) : (
          <Circle cx={mx} cy={CY} r={6} fill={tone} />
        )}
        <SvgText x={valueAt} y={14} textAnchor="middle" fontFamily={FontFamily.semibold} fontSize={12} fill={Colors.inkStrong}>
          {valueText}
        </SvgText>
        {placed.map((e) => (
          <SvgText key={e.v} x={e.at} y={50} textAnchor="middle" fontFamily={FontFamily.regular} fontSize={12} fill={Colors.secondary}>
            {e.text}
          </SvgText>
        ))}
        {word ? (
          <SvgText x={mid} y={50} textAnchor="middle" fontFamily={FontFamily.medium} fontSize={12} fill={Colors.detail}>
            Range
          </SvgText>
        ) : null}
      </Svg>
    </View>
  );
}

