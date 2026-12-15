import { StyleSheet, Text, View } from 'react-native';

import BottomSheet from '@/shared/components/BottomSheet/BottomSheet';
import Button from '@/shared/components/Button/Button';
import TextButton from '@/shared/components/TextButton/TextButton';
import TextInput from '@/shared/components/TextInput/TextInput';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

type Props = {
  visible: boolean;
  url: string;
  onChangeUrl: (url: string) => void;
  error?: string;
  saving: boolean;
  /** The address in use now, and the .env one. */
  current: string;
  fallback: string;
  overridden: boolean;
  onSave: () => void;
  onReset: () => void;
  onClose: () => void;
};

/**
 * TESTING ONLY (ENABLE_SERVER_SWITCH): the backend's base URL, opened by five taps on the
 * Activate your account title. Not a patient-facing screen.
 */
export default function ServerSheet({
  visible,
  url,
  onChangeUrl,
  error,
  saving,
  current,
  fallback,
  overridden,
  onSave,
  onReset,
  onClose,
}: Props) {
  return (
    <BottomSheet visible={visible} title="API server" onClose={onClose} avoidKeyboard>
      <View style={styles.stack}>
        <Text style={styles.note}>
          For testing. Every call goes to this address from now on, and after the app restarts. A
          saved sign-in is cleared.
        </Text>
        <TextInput
          label="Base URL"
          value={url}
          onChangeText={onChangeUrl}
          error={error}
          placeholder="https://example.ngrok-free.dev"
          keyboardType="url"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
          returnKeyType="done"
          onSubmitEditing={onSave}
          testID="server-url"
        />
        <View style={styles.facts}>
          <Text style={styles.fact}>
            <Text style={styles.factLabel}>In use: </Text>
            {current}
            {overridden ? ' (typed in)' : ' (from .env)'}
          </Text>
          {overridden ? (
            <Text style={styles.fact}>
              <Text style={styles.factLabel}>.env: </Text>
              {fallback}
            </Text>
          ) : null}
        </View>
        <Button title="Save" onPress={onSave} loading={saving} testID="server-save" />
        {overridden ? (
          <TextButton title="Use the .env address" onPress={onReset} disabled={saving} testID="server-reset" />
        ) : null}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 16 },
  note: { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 20, color: Colors.muted },
  facts: { gap: 4 },
  fact: { fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 18, color: Colors.muted },
  factLabel: { fontFamily: FontFamily.semibold, color: Colors.text },
});
