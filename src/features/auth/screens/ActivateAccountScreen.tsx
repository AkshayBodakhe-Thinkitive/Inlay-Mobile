import { useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import AuthScreen from '../components/AuthScreen/AuthScreen';
import ServerSheet from '../components/ServerSheet/ServerSheet';
import Button from '@/shared/components/Button/Button';
import CodeInput from '../components/CodeInput/CodeInput';
import DatePicker from '@/shared/components/DatePicker/DatePicker';
import FooterLink from '../components/FooterLink/FooterLink';
import { IconMail } from '@/shared/components/Icons/Icons';
import TextInput, { type AppTextInputRef } from '@/shared/components/TextInput/TextInput';
import { ENABLE_SERVER_SWITCH } from '@/shared/config/env';
import { FontFamily } from '@/shared/constants/FontConstants';
import type { AuthScreenProps } from '@/navigation/types';
import type { AccountStatus } from '@/shared/types/account';

import { useActivateAccount } from '../hooks/useActivateAccount';
import { useServerSwitch } from '../hooks/useServerSwitch';

type Props = AuthScreenProps<'Activate'> & { onSignIn: (status: AccountStatus) => void };

export default function ActivateAccountScreen({ navigation, onSignIn }: Props) {
  const dobRef = useRef<AppTextInputRef>(null);

  // Going back from Create password cancels the accepted code, so it must be entered again.
  // An invitation for a login that already exists signs the patient in straight away.
  const form = useActivateAccount((result, email) =>
    result.next === 'createPassword'
      ? navigation.navigate('SetPassword', { email, activationToken: result.activationToken })
      : onSignIn(result.status),
  );
  // TESTING ONLY: five taps on the title open the API server sheet (behind ENABLE_SERVER_SWITCH).
  const server = useServerSwitch();

  return (
    <AuthScreen
      title="Activate your account"
      onTitlePress={ENABLE_SERVER_SWITCH ? server.tapTitle : undefined}
      error={form.formError}
      onErrorHide={form.clearFormError}
      notice={server.notice}
      onNoticeHide={server.clearNotice}
      description={
        <>
          Enter your email, date of birth and the{' '}
          <Text style={styles.bold}>6-digit code</Text> from your invitation.
        </>
      }>
      <View style={styles.stack}>
        <TextInput
          label="Email address"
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
          onSubmitEditing={() => dobRef.current?.focus()}
          testID="activate-email"
        />
        <DatePicker
          ref={dobRef}
          label="Date of birth"
          value={form.dateOfBirth}
          onChangeText={form.setDateOfBirth}
          error={form.fieldErrors.dateOfBirth}
          minDate={OLDEST_BIRTH_DATE}
          maxDate={new Date()}
          initialDate={BIRTH_DATE_START}
          testID="activate-dob"
        />
        <CodeInput
          label="One-time code"
          value={form.code}
          onChangeText={form.setCode}
          onComplete={(code) => form.submit(code)}
          error={form.fieldErrors.code}
          testID="activate-code"
        />
        <Button
          title="Verify code"
          onPress={() => form.submit()}
          loading={form.loading}
          testID="activate-submit"
        />
      </View>
      <FooterLink
        prompt="Already set a password?"
        action="Sign in"
        onPress={() => navigation.navigate('Login')}
      />
      {ENABLE_SERVER_SWITCH ? (
        <ServerSheet
          visible={server.open}
          url={server.url}
          onChangeUrl={server.setUrl}
          error={server.error}
          saving={server.saving}
          current={server.server.current}
          fallback={server.server.fallback}
          overridden={server.overridden}
          onSave={server.save}
          onReset={server.reset}
          onClose={server.close}
        />
      ) : null}
    </AuthScreen>
  );
}

/** The earliest date of birth accepted, as the validation checks (isValidDate). */
const OLDEST_BIRTH_DATE = new Date(1900, 0, 1);

/** Where the date of birth picker starts when the field is empty: forty years back, near most patients' birth years. */
const BIRTH_DATE_START = new Date(new Date().getFullYear() - 40, 0, 1);

const styles = StyleSheet.create({
  stack: { gap: 20 },
  bold: { fontFamily: FontFamily.semibold },
});
