import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, BackHandler, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Button from '@/shared/components/Button/Button';
import { IconFaceId } from '@/shared/components/Icons/Icons';
import PageGround from '@/shared/components/PageGround/PageGround';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { useFaceIdSetting } from '@/shared/hooks/useFaceIdSetting';
import { checkFaceId, FaceIdWords } from '@/shared/services/faceId';

const FaceIcon = ({ color }: { color: string }) => <IconFaceId size={20} color={color} />;

type Props = {
  /** "Sign in with password": signs out, so the patient signs in again with their password. */
  onUsePassword: () => void;
  children: ReactNode;
};

/**
 * Covers the signed-in app when it opens, or comes back from the background, while "Face ID to
 * open the app" is on. It asks for the patient's face straight away; signing in with the
 * password instead is always there.
 */
export default function FaceIdLock({ onUsePassword, children }: Props) {
  const on = useFaceIdSetting();
  const insets = useSafeAreaInsets();
  // Locked from the start when it's on, so the record never shows unlocked. Turning it on in
  // Profile doesn't lock the page it's on: only leaving the app does.
  const [locked, setLocked] = useState(on);
  const [checking, setChecking] = useState(false);
  const [note, setNote] = useState<string>();
  const show = on && locked;
  // While the phone's prompt is up. Some Android phones pause the app for it, which React Native
  // reports as going to the background; that mustn't count as leaving the app.
  const prompting = useRef(false);

  const unlock = useCallback(async () => {
    if (prompting.current) return;
    prompting.current = true;
    setChecking(true);
    setNote(undefined);
    const result = await checkFaceId('Unlock Inlay Health');
    prompting.current = false;
    setChecking(false);
    if (result.ok) setLocked(false);
    else if (result.reason === 'unavailable')
      setNote(`${FaceIdWords.name} isn’t available right now. Sign in with your password instead.`);
    else if (result.reason === 'failed') setNote('That didn’t work. Try again, or sign in with your password.');
  }, []);

  // Leaving the app locks it; coming back asks for the face. The prompt itself doesn't count: on
  // iOS it only makes the app inactive, and on Android any pause it causes is ignored.
  useEffect(() => {
    if (!on) return;
    let away = false;
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') {
        if (prompting.current) return;
        away = true;
        setLocked(true);
      } else if (state === 'active' && away) {
        away = false;
        void unlock();
      }
    });
    return () => sub.remove();
  }, [on, unlock]);

  // On launch, ask once the first frame is up.
  useEffect(() => {
    if (!show || AppState.currentState !== 'active') return;
    const timer = setTimeout(() => void unlock(), 300);
    return () => clearTimeout(timer);
    // Only on mount: later prompts come from returning to the app or the button.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Android's back button mustn't reach the screens underneath.
  useEffect(() => {
    if (!show) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, [show]);

  return (
    <View style={styles.fill}>
      <View
        style={styles.fill}
        importantForAccessibility={show ? 'no-hide-descendants' : 'auto'}
        accessibilityElementsHidden={show}>
        {children}
      </View>
      {show ? (
        <View style={[StyleSheet.absoluteFill, styles.screen]} accessibilityViewIsModal>
          <View style={[styles.body, { paddingTop: insets.top }]}>
            <PageGround />
            <View style={styles.mark}>
              <IconFaceId size={36} color={Colors.primary} />
            </View>
            <Text style={styles.title} accessibilityRole="header">
              Unlock Inlay Health
            </Text>
            {note ? (
              <Text style={styles.note} accessibilityRole="alert">
                {note}
              </Text>
            ) : null}
          </View>
          <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
            <View style={styles.footerInner}>
              <Button title={FaceIdWords.unlock} icon={FaceIcon} onPress={() => void unlock()} loading={checking} />
              <Button title="Sign in with password" variant="outline" onPress={onUsePassword} disabled={checking} />
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  screen: { backgroundColor: Colors.background },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, paddingHorizontal: 24 },
  mark: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1,
    borderColor: Colors.primaryEdge,
    backgroundColor: Colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontFamily: FontFamily.medium, fontSize: 18, lineHeight: 26, color: Colors.content, textAlign: 'center' },
  note: {
    maxWidth: 320,
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.secondary,
    textAlign: 'center',
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
    backgroundColor: Colors.background,
    paddingTop: 12,
    paddingHorizontal: 16,
  },
  footerInner: { width: '100%', maxWidth: 420, alignSelf: 'center', gap: 12 },
});
