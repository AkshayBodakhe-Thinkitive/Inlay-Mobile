import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Button from '@/shared/components/Button/Button';
import PageGround from '@/shared/components/PageGround/PageGround';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Space, Width } from '@/shared/constants/layout';

const ART = require('../../../../assets/images/errors/session-expired.png');

/**
 * Shown when the signed-in session can no longer be renewed (the refresh token expired or was
 * revoked; see shared/api/tokenRefresh.ts). Design: Inlay-Project session-expired. The tokens
 * are already forgotten; "Sign in again" opens Sign in.
 */
export default function SessionExpiredScreen({ onSignIn }: { onSignIn: () => void }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <PageGround />
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + Space.section }]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          <View style={styles.art}>
            <Image source={ART} style={styles.artImage} resizeMode="cover" accessibilityIgnoresInvertColors />
          </View>
          <View style={styles.copy}>
            <Text style={styles.title} accessibilityRole="header">
              Session expired
            </Text>
            <Text style={styles.description}>
              For your security, you were signed out. Sign in again to continue.
            </Text>
          </View>
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.footerColumn}>
          <Button title="Sign in again" onPress={onSignIn} testID="session-expired-sign-in" />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  // The copy sits in the middle of the space the footer leaves.
  scroll: {
    flexGrow: 1,
    width: '100%',
    maxWidth: Width.column + Space.gutter * 2,
    alignSelf: 'center',
    paddingHorizontal: Space.gutter,
    paddingBottom: Space.section,
  },
  body: { flex: 1, justifyContent: 'center', gap: Space.section },
  // The art is drawn 4:3 with room around it; 3:2 crops only margin.
  art: { width: '100%', aspectRatio: 3 / 2, overflow: 'hidden' },
  // Sized outright: on the web an Image left to size itself takes the file's pixels.
  artImage: { width: '100%', height: '100%' },
  copy: { gap: Space.inline },
  title: {
    fontFamily: FontFamily.semibold,
    fontSize: 20,
    lineHeight: 28,
    color: Colors.content,
    textAlign: 'center',
  },
  description: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.detail,
    textAlign: 'center',
  },
  footer: {
    backgroundColor: Colors.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
    paddingTop: 16,
    paddingHorizontal: Space.gutter,
  },
  footerColumn: { width: '100%', maxWidth: Width.column, alignSelf: 'center' },
});
