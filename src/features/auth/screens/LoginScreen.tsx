import { useCallback, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import AuthScreen from '../components/AuthScreen/AuthScreen';
import Button from '@/shared/components/Button/Button';
import { IconMail } from '@/shared/components/Icons/Icons';
import PasswordInput from '@/shared/components/PasswordInput/PasswordInput';
import TextButton from '@/shared/components/TextButton/TextButton';
import TextInput, { type AppTextInputRef } from '@/shared/components/TextInput/TextInput';
import type { AuthScreenProps } from '@/navigation/types';

import { useSignIn } from '../hooks/useSignIn';

type Props = AuthScreenProps<'Login'> & { onSignIn: () => void };

export default function LoginScreen({ navigation, route, onSignIn }: Props) {
  const passwordRef = useRef<AppTextInputRef>(null);
  // Opened from Activate for an account that's already active: the email is filled in.
  const created = route.params?.created === true;
  // Back from Reset password: say so once ("Password changed"), until the toast has shown.
  const changedAt = route.params?.passwordChangedAt;
  const [noticeShownFor, setNoticeShownFor] = useState<number>();
  const notice = changedAt !== undefined && changedAt !== noticeShownFor ? PASSWORD_CHANGED : undefined;
  const clearNotice = useCallback(() => setNoticeShownFor(changedAt), [changedAt]);
  const form = useSignIn(route.params?.email ?? '', {
    onSignedIn: onSignIn,
    onCode: (mfaToken, email) => navigation.navigate('TwoFactor', { mfaToken, email }),
  });

  return (
    <AuthScreen
      title={created ? 'Sign in' : 'Welcome back'}
      error={form.formError}
      onErrorHide={form.clearFormError}
      notice={notice}
      onNoticeHide={clearNotice}
      // TEMPORARY, dev and testing only: a long press on the title opens Activate, since a
      // signed-out device otherwise always starts here. Remove before release.
      onTitleLongPress={() => navigation.navigate('Activate')}>
      <View style={styles.stack}>
        <TextInput
          label="Email"
          icon={IconMail}
          required
          value={form.email}
          onChangeText={form.setEmail}
          error={form.fieldErrors.email}
          placeholder="Enter email"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          onSubmitEditing={() => passwordRef.current?.focus()}
          testID="sign-in-email"
        />
        <PasswordInput
          ref={passwordRef}
          label="Password"
          required
          value={form.password}
          onChangeText={form.setPassword}
          error={form.fieldErrors.password}
          placeholder="Enter password"
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={form.submit}
          testID="sign-in-password"
        />
        <View style={styles.forgot}>
          <TextButton
            title="Forgot password?"
            onPress={() => navigation.navigate('ForgotPassword', { email: form.email.trim() || undefined })}
            testID="sign-in-forgot"
          />
        </View>
        <Button
          title="Sign in"
          onPress={form.submit}
          loading={form.loading}
          testID="sign-in-submit"
        />
      </View>
    </AuthScreen>
  );
}

const PASSWORD_CHANGED = 'Password changed. Sign in with your new password.';

const styles = StyleSheet.create({
  stack: { gap: 20 },
  forgot: { alignSelf: 'flex-end', marginTop: -4 },
});
