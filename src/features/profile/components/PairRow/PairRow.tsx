import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Type } from '@/shared/constants/typography';

type Props = {
  label: string;
  /** The value on the right, or a control such as a switch. */
  children: ReactNode;
};

/** A label and its value on one line, as Access lists the sharing permission. */
export default function PairRow({ label, children }: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      {typeof children === 'string' ? (
        <Text style={styles.value} numberOfLines={1}>
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 20, paddingVertical: 14 },
  label: { flex: 1, fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 20, color: Colors.secondary },
  value: { flexShrink: 1, ...Type.title, color: Colors.detail, textAlign: 'right' },
});
