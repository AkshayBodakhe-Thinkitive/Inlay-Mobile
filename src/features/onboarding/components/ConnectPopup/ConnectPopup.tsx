import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import Button from '@/shared/components/Button/Button';
import TextButton from '@/shared/components/TextButton/TextButton';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

import type { ConnectState } from '../../hooks/useConnectRecords';

type Props = {
  /** Nothing to show when undefined. */
  state: ConnectState | undefined;
  /** Done, Close, or Cancel while waiting. */
  onClose: () => void;
  onRetry: () => void;
};

/** Centred popup: waiting for the hospital login, then connected or not connected. */
export default function ConnectPopup({ state, onClose, onRetry }: Props) {
  const settled = state?.phase === 'connected' || state?.phase === 'failed';

  return (
    <Modal visible={!!state} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.root}>
        <Pressable
          style={styles.scrim}
          onPress={settled ? onClose : undefined}
          accessibilityLabel="Close"
        />
        <View style={styles.card} accessibilityViewIsModal>
          {state?.phase === 'waiting' ? (
            <>
              <ActivityIndicator size="large" color={Colors.primary} />
              <Text style={styles.title}>Connecting to {state.name}</Text>
              <Text style={styles.body}>
                Sign in to your patient portal and tap Allow, then come back here. Waiting for your
                hospital…
              </Text>
              <TextButton title="Cancel" onPress={onClose} />
            </>
          ) : state?.phase === 'connected' ? (
            <>
              <View style={styles.check}>
                <Svg width={28} height={28} viewBox="0 0 28 28">
                  <Path
                    d="M6 14.5l5.5 5.5L22 8"
                    stroke={Colors.onPrimary}
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </Svg>
              </View>
              <Text style={styles.title}>{state.name} connected</Text>
              <Text style={styles.body}>Your records will start to arrive on their own.</Text>
              <View style={styles.action}>
                <Button title="Done" onPress={onClose} />
              </View>
            </>
          ) : state?.phase === 'failed' ? (
            <>
              <Text style={styles.title}>We couldn’t connect {state.name}</Text>
              <Text style={styles.body}>{state.message}</Text>
              <View style={styles.action}>
                <Button title="Try again" onPress={onRetry} />
              </View>
              <TextButton title="Close" onPress={onClose} />
            </>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: Colors.scrim },
  card: {
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.background,
    borderRadius: 20,
    paddingHorizontal: 24,
    paddingVertical: 28,
  },
  check: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: FontFamily.semibold,
    fontSize: 18,
    lineHeight: 24,
    color: Colors.text,
    textAlign: 'center',
  },
  body: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.muted,
    textAlign: 'center',
  },
  action: { alignSelf: 'stretch', marginTop: 8 },
});
