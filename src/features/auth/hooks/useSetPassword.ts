import { useCallback, useState } from 'react';

import { problemMessage } from '@/shared/api/problem';
import type { AccountStatus } from '@/shared/types/account';

import { setPassword as savePassword } from '../services/authService';
import { AuthError, PasswordRejectedError } from '../types';
import { confirmError, newPasswordError } from '../utils/validation';

type Handlers = {
  /** The password is set and the patient is signed in; `status` says where they belong. */
  onSignedIn: (status: AccountStatus) => void;
  /** The backend wants a 2FA code first: open the 2FA screen with this token. */
  onCode: (mfaToken: string) => void;
};

/** Create password: `activationToken` comes from the verified invitation. */
export function useSetPassword(activationToken: string, { onSignedIn, onCode }: Handlers) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{ password?: string; confirm?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);

  const clearFormError = useCallback(
    () => setErrors(({ form: _form, ...fields }) => fields),
    [],
  );

  async function submit() {
    if (loading) return;
    const found = {
      password: newPasswordError(password),
      confirm: confirmError(password, confirm),
    };
    setErrors(found);
    if (found.password || found.confirm) return;

    setLoading(true);
    try {
      const result = await savePassword(activationToken, password);
      if (result.next === 'code') onCode(result.mfaToken);
      else onSignedIn(result.status);
    } catch (e) {
      if (e instanceof PasswordRejectedError) setErrors({ password: e.message });
      else if (e instanceof AuthError) setErrors({ form: e.message });
      else setErrors({ form: problemMessage(e, 'Something went wrong. Please try again.') });
    } finally {
      setLoading(false);
    }
  }

  return { password, confirm, errors, clearFormError, loading, setPassword, setConfirm, submit };
}
