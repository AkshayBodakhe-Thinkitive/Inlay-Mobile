import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/shared/constants/colors';
import { Type } from '@/shared/constants/typography';

import type { AppNotification } from '../../types';

/** The last two words held together, so a wrapped line never leaves one word alone. */
const keepLastPair = (text: string) => text.replace(/ (\S+)$/, ' $1');

type Props = { notification: AppNotification; when: string; onPress: () => void };

/**
 * One notification: the title, when it came and its line. Unread, it sits on a faint teal ground
 * with a teal edge along its foot; read, it turns into the page's white card, the same size.
 */
export default function NoticeCard({ notification: n, when, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${n.read ? '' : 'Unread. '}${n.title}. ${n.body}. ${when}`}
      style={({ pressed }) => [styles.card, n.read ? styles.read : styles.unread, pressed && styles.pressed]}>
      <View style={styles.head}>
        <Text style={styles.title} numberOfLines={2}>
          {keepLastPair(n.title)}
        </Text>
        <Text style={n.read ? styles.whenRead : styles.when} maxFontSizeMultiplier={1.3}>
          {when}
        </Text>
      </View>
      <Text style={Type.label} numberOfLines={3}>
        {keepLastPair(n.body)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { padding: 12, borderRadius: 8, gap: 4 },
  unread: {
    backgroundColor: Colors.unreadGround,
    borderBottomWidth: 1,
    borderBottomColor: Colors.primaryEdge,
  },
  // The 1 pt foot becomes padding, so a card keeps its height once read.
  read: {
    backgroundColor: Colors.cardFill,
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)',
    paddingBottom: 13,
  },
  pressed: { opacity: 0.8 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  title: { flex: 1, ...Type.title },
  when: { ...Type.label, color: Colors.detail, fontVariant: ['tabular-nums'] },
  whenRead: { ...Type.caption, color: Colors.chevron, fontVariant: ['tabular-nums'] },
});
