import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Colors } from '@/shared/constants/colors';

/** The design's card: white at 60% on the page, radius 8, 12 inside, the softest shadow. */
export default function RecordCard({ children }: { children: ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.cardFill,
    borderRadius: 8,
    padding: 12,
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)',
  },
});
