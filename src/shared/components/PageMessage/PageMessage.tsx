import { StyleSheet, Text } from 'react-native';

import { Colors } from '@/shared/constants/colors';
import { Type } from '@/shared/constants/typography';

/** A centred line on a page: "Loading", "We couldn't find that". */
export default function PageMessage({ children }: { children: string }) {
  return <Text style={[Type.label, styles.text]}>{children}</Text>;
}

const styles = StyleSheet.create({
  text: { textAlign: 'center', paddingVertical: 32, color: Colors.secondary },
});
