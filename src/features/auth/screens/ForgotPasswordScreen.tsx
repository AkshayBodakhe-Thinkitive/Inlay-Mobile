import { StyleSheet, Text, View } from 'react-native';

import AuthScreen from '../components/AuthScreen/AuthScreen';
import Button from '@/shared/components/Button/Button';
import FooterLink from '../components/FooterLink/FooterLink';
import { IconMail } from '@/shared/components/Icons/Icons';
import TextInput from '@/shared/components/TextInput/TextInput';
import { FontFamily } from '@/shared/constants/FontConstants';
import type { AuthScreenProps } from '@/navigation/types';

import { useForgotPassword } from '../hooks/useForgotPassword';

/**
 * Forgot password, step 1 (INLAY-377): where to send the reset code. Not in the design yet, so
 * it follows the other sign-in screens. Opened from "Forgot password?" on Sign in.
 */
export default function ForgotPasswordScreen({ navigation, route }: AuthScreenProps<'ForgotPassword'>) {
  const form = useForgotPassword(route.params?.email ?? '', (email) =>
    navigation.navigate('ResetPassword', { email }),
  );

  return (
    <AuthScreen
      title="Forgot your password?"
      description={
        <>
          Enter the email you use for Inlay. We’ll send you a{' '}
          <Text style={styles.bold}>6-digit code</Text> to set a new password.
        </>
      }
      error={form.formError}
      onErrorHide={form.clearFormError}>
      <View style={styles.stack}>
        <TextInput
          label="Email address"
          icon={IconMail}
          required
          value={form.email}
          onChangeText={form.setEmail}
          error={form.fieldError}
          placeholder="Enter email"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="send"
          onSubmitEditing={form.submit}
          testID="forgot-email"
        />
        <Button
          title="Send code"
          onPress={form.submit}
          loading={form.loading}
          testID="forgot-submit"
        />
      </View>
      <FooterLink prompt="Remembered it?" action="Back to sign in" onPress={() => navigation.goBack()} />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 20 },
  bold: { fontFamily: FontFamily.semibold },
});
