import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/shared/constants/colors';
import { Type } from '@/shared/constants/typography';

const TONES = {
  /** What something is: "Outside your clinic". */
  muted: { ink: Colors.secondary, fill: Colors.mutedTagFill, edge: Colors.mutedTagEdge },
  /** Good news: "Active". */
  ok: { ink: '#24673D', fill: '#ECFDF3', edge: 'rgba(47, 127, 77, 0.06)' },
  /** Something the plan brings: "Included in paid plan". */
  primary: { ink: Colors.inkPrimary, fill: Colors.primaryTint, edge: Colors.primaryEdge },
  /** Something that needs a look: "Overdue". */
  clay: { ink: Colors.clayTag, fill: Colors.clayTagFill, edge: Colors.clayTagEdge },
} as const;

export type TagTone = keyof typeof TONES;

/** A small tinted badge beside a row's title. */
export default function Tag({ tone, children }: { tone: TagTone; children: string }) {
  const t = TONES[tone];
  return (
    <View style={[styles.tag, { backgroundColor: t.fill, borderColor: t.edge }]}>
      <Text style={[Type.tag, { color: t.ink }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    alignSelf: 'flex-start',
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
});
