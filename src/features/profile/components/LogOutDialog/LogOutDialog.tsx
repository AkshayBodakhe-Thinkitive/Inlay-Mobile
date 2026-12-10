import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import Button from '@/shared/components/Button/Button';
import { IconLogout } from '@/shared/components/Icons/Icons';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Type } from '@/shared/constants/typography';

type Props = { visible: boolean; onLogOut: () => void; onClose: () => void };

/** "Are you sure you want to log out?", centred over the page, with a red Log out and Not now. */
export default function LogOutDialog({ visible, onLogOut, onClose }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.layer}>
        <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel="Close" />
        <View style={styles.dialog} accessibilityViewIsModal>
          <View style={styles.head}>
            <View style={styles.tile}>
              <IconLogout size={18} color={Colors.highIcon} />
            </View>
            <Text style={[Type.section, styles.center]} accessibilityRole="header">
              Are you sure you want to log out?
            </Text>
            {/* The design mentions an OTP here; 2FA isn't built yet (INLAY-373), so it says what's true today. */}
            <Text style={[styles.text, styles.center]}>
              You’ll need your email and password to sign in again.
            </Text>
          </View>
          <View style={styles.actions}>
            <Button title="Log out" variant="danger" onPress={onLogOut} />
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              style={({ pressed }) => [styles.quiet, pressed && styles.pressed]}>
              <Text style={styles.quietText}>Not now</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  layer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 26 },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: Colors.scrim },
  dialog: {
    width: '100%',
    maxWidth: 340,
    gap: 20,
    paddingTop: 24,
    paddingBottom: 20,
    paddingHorizontal: 24,
    borderRadius: 16,
    backgroundColor: Colors.background,
  },
  head: { alignItems: 'center', gap: 8 },
  tile: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.highTint,
  },
  center: { textAlign: 'center' },
  text: { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 20, color: Colors.secondary },
  actions: { gap: 4 },
  quiet: { height: 40, alignItems: 'center', justifyContent: 'center' },
  quietText: { fontFamily: FontFamily.medium, fontSize: 16, lineHeight: 20, color: Colors.detail },
  pressed: { opacity: 0.7 },
});
