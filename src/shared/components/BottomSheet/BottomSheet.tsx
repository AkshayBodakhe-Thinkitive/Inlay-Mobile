import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Radius, Width } from '@/shared/constants/layout';

type Props = {
  visible: boolean;
  title: string;
  /** Beside the title, e.g. a status tag. */
  titleRight?: ReactNode;
  onClose: () => void;
  /** Lifts the sheet over the keyboard, for a sheet with text fields. */
  avoidKeyboard?: boolean;
  children: ReactNode;
};

/** A bottom sheet over the page. Closed by a tap outside it or the system back; the scrim fills the whole screen. */
export default function BottomSheet({ visible, title, titleRight, onClose, avoidKeyboard, children }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.root} behavior={avoidKeyboard ? 'padding' : undefined} enabled={!!avoidKeyboard}>
        <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel="Close" />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.handle} />
          <View style={styles.head}>
            <Text style={styles.title} accessibilityRole="header">
              {title}
            </Text>
            {titleRight}
          </View>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.body}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: Colors.scrim },
  // Full width on a phone; a centred column on a tablet.
  sheet: {
    width: '100%',
    maxWidth: Width.column + 32,
    alignSelf: 'center',
    maxHeight: '85%',
    backgroundColor: Colors.background,
    borderTopLeftRadius: Radius.sheet,
    borderTopRightRadius: Radius.sheet,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    marginBottom: 16,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  title: { fontFamily: FontFamily.semibold, fontSize: 18, lineHeight: 24, color: Colors.inkStrong },
  scroll: { flexGrow: 0 },
  body: { gap: 20, paddingBottom: 4 },
});
