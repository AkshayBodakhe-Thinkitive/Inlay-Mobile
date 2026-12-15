import { StyleSheet, Text, View } from 'react-native';

import AuthScreen from '../components/AuthScreen/AuthScreen';
import Button from '@/shared/components/Button/Button';
import CodeInput from '../components/CodeInput/CodeInput';
import FooterLink from '../components/FooterLink/FooterLink';
import TextButton from '@/shared/components/TextButton/TextButton';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import type { AuthScreenProps } from '@/navigation/types';
import type { AccountStatus } from '@/shared/types/account';

import { useTwoFactor } from '../hooks/useTwoFactor';

type Props = AuthScreenProps<'TwoFactor'> & { onSignIn: (status: AccountStatus) => void };

/**
 * Two-step verification (INLAY-373): the 6-digit code the backend emails at sign-in. Not in the
 * design yet, so it follows Activate your account: the same shell, code field and auto-submit.
 */
export default function TwoFactorScreen({ navigation, route, onSignIn }: Props) {
  const { mfaToken, email } = route.params;
  const form = useTwoFactor(mfaToken, onSignIn);

  return (
    <AuthScreen
      title="Check your email"
      error={form.error}
      onErrorHide={form.clearError}
      description={
        <>
          We sent a <Text style={styles.bold}>6-digit code</Text> to{' '}
          <Text style={styles.bold}>{email}</Text>. Enter it to sign in.
        </>
      }>
      <View style={styles.stack}>
        <CodeInput
          label="Verification code"
          value={form.code}
          onChangeText={form.setCode}
          onComplete={(code) => form.submit(code)}
          error={form.fieldError}
          editable={!form.expired}
          autoFocus
          testID="two-factor-code"
        />
        <Button
          title="Verify"
          onPress={() => form.submit()}
          loading={form.loading}
          testID="two-factor-submit"
        />
        <View style={styles.resend}>
          <Text style={styles.muted}>Didn’t get it? </Text>
          {form.wait > 0 ? (
            <Text style={styles.muted}>Resend code in {form.wait}s</Text>
          ) : (
            <TextButton
              title="Resend code"
              onPress={form.resend}
              disabled={form.resending || form.expired}
              testID="two-factor-resend"
            />
          )}
        </View>
        {form.notice ? <Text style={[styles.muted, styles.notice]}>{form.notice}</Text> : null}
      </View>
      <FooterLink
        prompt={form.expired ? 'Code expired?' : 'Not your account?'}
        action="Back to sign in"
        onPress={() => navigation.goBack()}
      />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 20 },
  bold: { fontFamily: FontFamily.semibold },
  resend: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' },
  muted: { fontFamily: FontFamily.regular, fontSize: 15, color: Colors.muted },
  notice: { textAlign: 'center', marginTop: -8 },
});
