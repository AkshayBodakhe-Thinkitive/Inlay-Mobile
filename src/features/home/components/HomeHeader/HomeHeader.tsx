import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconBellOutline } from '@/shared/components/Icons/Icons';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Type } from '@/shared/constants/typography';

const PHOTO = require('../../../../../assets/images/patient-avatar.jpg');

type Props = {
  name: string;
  unread: number;
  onProfile?: () => void;
  onNotifications?: () => void;
};

/** "Good morning" before noon, "Good afternoon" before 6 PM, then "Good evening". */
export function greetingFor(now: Date = new Date()) {
  const h = now.getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

/** The white bar on top of Home: the patient's photo, a greeting by the hour, and the bell. */
export default function HomeHeader({ name, unread, onProfile, onNotifications }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
      <View style={styles.row}>
        <Pressable
          onPress={onProfile}
          accessibilityRole="button"
          accessibilityLabel="Your profile"
          hitSlop={4}
          style={({ pressed }) => [styles.avatar, pressed && styles.pressed]}>
          <Image source={PHOTO} style={styles.photo} accessibilityIgnoresInvertColors />
        </Pressable>
        <View style={styles.names}>
          <Text style={styles.name} accessibilityRole="header" numberOfLines={1}>
            {`${greetingFor()}, ${name}`}
          </Text>
          <Text style={Type.label}>Here’s what’s important today.</Text>
        </View>
        <Pressable
          onPress={onNotifications}
          accessibilityRole="button"
          accessibilityLabel={unread ? `Notifications, ${unread} new` : 'Notifications'}
          hitSlop={2}
          style={({ pressed }) => [styles.bell, pressed && styles.pressed]}>
          <IconBellOutline size={24} color={Colors.detail} />
          {unread > 0 ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unread > 99 ? '99' : String(unread)}</Text>
            </View>
          ) : null}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.rule,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  pressed: { opacity: 0.8 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.rule,
    backgroundColor: Colors.primaryTint,
  },
  photo: { width: '100%', height: '100%' },
  // minWidth 0 lets a longer greeting wrap instead of pushing the bell off.
  names: { flex: 1, minWidth: 0, gap: 2 },
  name: { ...Type.section, color: Colors.content },
  bell: {
    flexShrink: 0,
    marginLeft: 'auto',
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // The one red besides an out-of-range mark: the unread count.
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: 14,
    height: 14,
    borderRadius: 7,
    paddingHorizontal: 3,
    backgroundColor: Colors.high,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontFamily: FontFamily.medium,
    fontSize: 10,
    lineHeight: 14,
    color: Colors.onPrimary,
  },
});
