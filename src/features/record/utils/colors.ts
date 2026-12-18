import { Colors } from '@/shared/constants/colors';

import type { Level } from '../types';

const YELLOW = [0xe2, 0xa4, 0x00];
const RED = [0xe5, 0x48, 0x4d];
const GREEN = [0x34, 0xa8, 0x62];

const hex = (c: number[]) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
const mix = (a: number[], b: number[], k: number) => hex(a.map((v, i) => v + (b[i] - v) * k));

/** A result's colour: green in range, yellow at the edge, shading to red well beyond it. */
export function pointColor(level: Level, severity: number) {
  if (level === 'none') return Colors.muted;
  if (level === 'in') return hex(GREEN);
  if (level === 'borderline') return hex(YELLOW);
  return mix(YELLOW, RED, Math.min(Math.max(severity, 0), 1));
}

/** The status colours: dot or edge, and the deeper text on its tint. */
export const LEVEL = {
  out: { mark: Colors.high, text: '#B42318' },
  borderline: { mark: '#F28A1E', text: '#B54708' },
  in: { mark: Colors.ok, text: '#067647' },
  none: { mark: Colors.muted, text: Colors.muted },
} as const;
