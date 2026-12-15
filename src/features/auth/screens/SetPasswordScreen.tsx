import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import AuthScreen from '../components/AuthScreen/AuthScreen';
import Button from '@/shared/components/Button/Button';
import PasswordInput from '@/shared/components/PasswordInput/PasswordInput';
import type { AppTextInputRef } from '@/shared/components/TextInput/TextInput';
import type { AuthScreenProps } from '@/navigation/types';
import type { AccountStatus } from '@/shared/types/account';

import { useSetPassword } from '../hooks/useSetPassword';

type Props = AuthScreenProps<'SetPassword'> & { onSignIn: (status: AccountStatus) => void };

export default function SetPasswordScreen({ navigation, route, onSignIn }: Props) {
  const confirmRef = useRef<AppTextInputRef>(null);
  const { email, activationToken } = route.params;

  // Setting the password activates the account and signs the patient in, straight on to
  // first-time setup. If the backend asks for a 2FA code first, that comes in between.
  const form = useSetPassword(activationToken, {
    onSignedIn: onSignIn,
    onCode: (mfaToken) => navigation.navigate('TwoFactor', { mfaToken, email }),
  });

  return (
    <AuthScreen
      title="Create your password"
      error={form.errors.form}
      onErrorHide={form.clearFormError}>
      <View style={styles.stack}>
        <PasswordInput
          label="New password"
          required
          value={form.password}
          onChangeText={form.setPassword}
          placeholder="Create a password"
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="next"
          onSubmitEditing={() => confirmRef.current?.focus()}
          error={form.errors.password}
          testID="set-password-new"
        />
        <PasswordInput
          ref={confirmRef}
          label="Confirm password"
          required
          value={form.confirm}
          onChangeText={form.setConfirm}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="go"
          onSubmitEditing={form.submit}
          error={form.errors.confirm}
          testID="set-password-confirm"
        />
        <Button
          title="Set password"
          onPress={form.submit}
          loading={form.loading}
          testID="set-password-submit"
        />
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({ stack: { gap: 20 } });
