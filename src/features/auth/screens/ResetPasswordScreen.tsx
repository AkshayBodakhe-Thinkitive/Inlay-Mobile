import { useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import AuthScreen from '../components/AuthScreen/AuthScreen';
import Button from '@/shared/components/Button/Button';
import CodeInput from '../components/CodeInput/CodeInput';
import FooterLink from '../components/FooterLink/FooterLink';
import PasswordInput from '@/shared/components/PasswordInput/PasswordInput';
import TextButton from '@/shared/components/TextButton/TextButton';
import type { AppTextInputRef } from '@/shared/components/TextInput/TextInput';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import type { AuthScreenProps } from '@/navigation/types';

import { useResetPassword } from '../hooks/useResetPassword';

/**
 * Forgot password, step 2 (INLAY-377): the emailed code and a new password. Not in the design
 * yet: it combines the 2FA code field with Create password's fields. Done -> Sign in.
 */
export default function ResetPasswordScreen({ navigation, route }: AuthScreenProps<'ResetPassword'>) {
  const { email } = route.params;
  const passwordRef = useRef<AppTextInputRef>(null);
  const confirmRef = useRef<AppTextInputRef>(null);

  // Back to Sign in (already under these screens), with the email in and a "Password changed" note.
  const form = useResetPassword(email, () =>
    navigation.popTo('Login', { email, passwordChangedAt: Date.now() }),
  );

  return (
    <AuthScreen
      title="Set a new password"
      description={
        <>
          We sent a <Text style={styles.bold}>6-digit code</Text> to{' '}
          <Text style={styles.bold}>{email}</Text>. Enter it with your new password.
        </>
      }
      error={form.formError}
      onErrorHide={form.clearFormError}
      notice={form.notice}
      onNoticeHide={form.clearNotice}>
      <View style={styles.stack}>
        <CodeInput
          label="Reset code"
          value={form.code}
          onChangeText={form.setCode}
          onComplete={() => passwordRef.current?.focus()}
          error={form.errors.code}
          autoFocus
          testID="reset-code"
        />
        <PasswordInput
          ref={passwordRef}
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
          testID="reset-new"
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
          testID="reset-confirm"
        />
        <Button
          title="Reset password"
          onPress={form.submit}
          loading={form.loading}
          testID="reset-submit"
        />
        <View style={styles.resend}>
          <Text style={styles.muted}>Didn’t get it? </Text>
          {form.wait > 0 ? (
            <Text style={styles.muted}>Resend code in {form.wait}s</Text>
          ) : (
            <TextButton
              title="Resend code"
              onPress={form.resend}
              disabled={form.resending}
              testID="reset-resend"
            />
          )}
        </View>
      </View>
      <FooterLink
        prompt="Remembered it?"
        action="Back to sign in"
        onPress={() => navigation.popTo('Login', { email })}
      />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 20 },
  bold: { fontFamily: FontFamily.semibold },
  resend: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' },
  muted: { fontFamily: FontFamily.regular, fontSize: 15, color: Colors.muted },
});
