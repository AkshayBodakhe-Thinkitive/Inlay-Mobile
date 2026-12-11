import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Appear from '@/shared/components/Appear/Appear';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Width } from '@/shared/constants/layout';

// An error stays longer: it usually needs reading, not just noticing.
const SHOWN_MS = { neutral: 2600, error: 4500 } as const;

type Props = {
  /** The line to show; nothing shows while it's undefined. */
  message?: string;
  /** Called when it has been shown long enough: clear `message` here. */
  onHide: () => void;
  /** `error` for a refusal from the server (red); `neutral` (dark) for a confirmation. */
  tone?: 'neutral' | 'error';
  /** `top` keeps it clear of the keyboard on screens with text fields. */
  placement?: 'top' | 'bottom';
};

/** A short note over the page ("Password changed") that goes away by itself. */
export default function Toast({ message, onHide, tone = 'neutral', placement = 'bottom' }: Props) {
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onHide, SHOWN_MS[tone]);
    return () => clearTimeout(t);
  }, [message, onHide, tone]);

  if (!message) return null;
  const edge = placement === 'top' ? { top: insets.top + 12 } : { bottom: insets.bottom + 24 };
  return (
    <View style={[styles.layer, edge]} pointerEvents="none">
      <Appear key={message}>
        <View
          style={[styles.toast, tone === 'error' && styles.error]}
          accessibilityLiveRegion="polite"
          accessibilityRole="alert">
          <Text style={[styles.text, tone === 'error' && styles.errorText]}>{message}</Text>
        </View>
      </Appear>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', left: 16, right: 16, alignItems: 'center', zIndex: 10 },
  toast: {
    maxWidth: Width.column,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: Colors.tabInk,
  },
  // The form-error colours (FormError), raised over the page.
  error: {
    backgroundColor: Colors.errorTint,
    borderWidth: 1,
    borderColor: Colors.errorHalo,
    shadowColor: Colors.error,
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  text: { fontFamily: FontFamily.medium, fontSize: 14, lineHeight: 20, color: Colors.onPrimary, textAlign: 'center' },
  errorText: { color: Colors.error },
});
