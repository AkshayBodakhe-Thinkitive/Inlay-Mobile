import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/shared/constants/colors';
import { Type } from '@/shared/constants/typography';

/** A ring and a word, for something that needs a look: "Records differ". The ring, not colour alone, carries the meaning. */
export default function StatusMark({ children }: { children: string }) {
  return (
    <View style={styles.row}>
      <View style={styles.ring} />
      <Text style={[Type.captionStrong, { color: Colors.detail }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ring: { width: 8, height: 8, borderRadius: 4, borderWidth: 1.8, borderColor: Colors.clay },
});
