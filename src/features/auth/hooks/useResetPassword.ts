import { useCallback, useState } from 'react';

import { problemMessage } from '@/shared/api/problem';

import { requestPasswordReset, resetPassword } from '../services/authService';
import { AuthError, CodeError, PasswordRejectedError } from '../types';
import { confirmError, newPasswordError } from '../utils/validation';
import { useCooldown } from './useCooldown';

type Errors = { code?: string; password?: string; confirm?: string };

/** Reset password: the code emailed to `email`, and the new password twice. */
export function useResetPassword(email: string, onDone: () => void) {
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  /** A refusal from the server, shown as a toast. */
  const [formError, setFormError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const cooldown = useCooldown();

  const clearFormError = useCallback(() => setFormError(undefined), []);
  const clearNotice = useCallback(() => setNotice(undefined), []);

  async function submit() {
    if (loading) return;
    const found: Errors = {
      code: code.length === 6 ? undefined : 'Enter all six digits.',
      password: newPasswordError(password),
      confirm: confirmError(password, confirm),
    };
    setErrors(found);
    setFormError(undefined);
    if (found.code || found.password || found.confirm) return;

    setLoading(true);
    try {
      await resetPassword(email, code, password);
      onDone();
    } catch (e) {
      if (e instanceof PasswordRejectedError) setErrors({ password: e.message });
      else {
        if (e instanceof CodeError) setCode('');
        setFormError(e instanceof AuthError ? e.message : problemMessage(e, 'Something went wrong. Please try again.'));
      }
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    if (resending || cooldown.left > 0) return;
    setFormError(undefined);
    setResending(true);
    try {
      await requestPasswordReset(email);
      setCode('');
      setNotice('We sent a new code. It can take a minute to arrive.');
      cooldown.restart();
    } catch (e) {
      setFormError(e instanceof AuthError ? e.message : problemMessage(e, 'Something went wrong. Please try again.'));
    } finally {
      setResending(false);
    }
  }

  return {
    code,
    password,
    confirm,
    errors,
    formError,
    clearFormError,
    notice,
    clearNotice,
    loading,
    resending,
    wait: cooldown.left,
    setCode,
    setPassword,
    setConfirm,
    submit,
    resend,
  };
}
