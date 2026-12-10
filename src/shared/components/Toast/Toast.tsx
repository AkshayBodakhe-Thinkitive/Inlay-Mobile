import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Appear from '@/shared/components/Appear/Appear';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

const SHOWN_MS = 2600;

type Props = {
  /** The line to show; nothing shows while it's undefined. */
  message?: string;
  /** Called when it has been shown long enough: clear `message` here. */
  onHide: () => void;
};

/** A short dark note at the foot of the page ("Password changed") that goes away by itself. */
export default function Toast({ message, onHide }: Props) {
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onHide, SHOWN_MS);
    return () => clearTimeout(t);
  }, [message, onHide]);

  if (!message) return null;
  return (
    <View style={[styles.layer, { bottom: insets.bottom + 24 }]} pointerEvents="none">
      <Appear key={message}>
        <View style={styles.toast} accessibilityLiveRegion="polite" accessibilityRole="alert">
          <Text style={styles.text}>{message}</Text>
        </View>
      </Appear>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  toast: {
    maxWidth: 420,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: Colors.tabInk,
  },
  text: { fontFamily: FontFamily.medium, fontSize: 14, lineHeight: 20, color: Colors.onPrimary, textAlign: 'center' },
});
