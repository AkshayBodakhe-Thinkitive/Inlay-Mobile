import { StyleSheet, Text, View } from 'react-native';

import { IconInfo } from '@/shared/components/Icons/Icons';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

/** A flat teal note with an info mark, for a caveat under a chart. */
export default function NoteBanner({ children }: { children: string }) {
  return (
    <View style={styles.banner} accessible accessibilityRole="text">
      <IconInfo size={16} color={Colors.primary} />
      <Text style={styles.text}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
    borderRadius: 8,
    backgroundColor: Colors.primaryTintPressed,
  },
  text: { flex: 1, fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 18, color: Colors.content },
});
