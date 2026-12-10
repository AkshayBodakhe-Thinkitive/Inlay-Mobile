import { useRef } from 'react';

import { useChangePassword } from '@/features/auth/hooks/useChangePassword';
import BottomSheet from '@/shared/components/BottomSheet/BottomSheet';
import Button from '@/shared/components/Button/Button';
import FormError from '@/shared/components/FormError/FormError';
import PasswordInput from '@/shared/components/PasswordInput/PasswordInput';
import type { AppTextInputRef } from '@/shared/components/TextInput/TextInput';

type Props = { visible: boolean; onClose: () => void; onChanged: () => void };

/**
 * Change password, over Profile: the current password, then a new one and its confirmation, with
 * the same rules as activation. The patient stays signed in.
 */
export default function ChangePasswordSheet({ visible, onClose, onChanged }: Props) {
  const form = useChangePassword(onChanged);
  const newRef = useRef<AppTextInputRef>(null);
  const confirmRef = useRef<AppTextInputRef>(null);

  const close = () => {
    form.reset();
    onClose();
  };

  return (
    <BottomSheet visible={visible} title="Change password" onClose={close} avoidKeyboard>
      {form.errors.form ? <FormError message={form.errors.form} /> : null}
      <PasswordInput
        label="Current password"
        value={form.current}
        onChangeText={form.setCurrent}
        placeholder="Enter your current password"
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="next"
        onSubmitEditing={() => newRef.current?.focus()}
        error={form.errors.current}
      />
      <PasswordInput
        ref={newRef}
        label="New password"
        value={form.password}
        onChangeText={form.setPassword}
        placeholder="Create a password"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        onSubmitEditing={() => confirmRef.current?.focus()}
        error={form.errors.password}
      />
      <PasswordInput
        ref={confirmRef}
        label="Confirm password"
        value={form.confirm}
        onChangeText={form.setConfirm}
        placeholder="Re-enter your password"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={() => void form.submit()}
        error={form.errors.confirm}
      />
      <Button title="Change password" onPress={() => void form.submit()} loading={form.loading} />
    </BottomSheet>
  );
}
