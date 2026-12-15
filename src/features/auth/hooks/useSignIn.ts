import { useCallback, useState } from 'react';

import { problemMessage } from '@/shared/api/problem';
import type { AccountStatus } from '@/shared/types/account';

import { signIn } from '../services/authService';
import { AuthError } from '../types';
import { validateSignIn, type SignInFieldErrors } from '../utils/validation';

type Handlers = {
  /** Signed in without a code (not expected for patients: the code is asked every time). */
  onSignedIn: (status: AccountStatus) => void;
  /** A code was emailed: open the 2FA screen with this token. */
  onCode: (mfaToken: string, email: string) => void;
};

export function useSignIn(initialEmail: string, { onSignedIn, onCode }: Handlers) {
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<SignInFieldErrors>({});
  const [formError, setFormError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const clearFormError = useCallback(() => setFormError(undefined), []);

  async function submit() {
    if (loading) return;
    const errors = validateSignIn(email, password);
    setFieldErrors(errors);
    setFormError(undefined);
    if (errors.email || errors.password) return;

    setLoading(true);
    try {
      const result = await signIn(email, password);
      if (result.next === 'code') {
        setPassword(''); // Back from the code screen shouldn't keep the password on screen.
        onCode(result.mfaToken, email.trim());
      } else {
        onSignedIn(result.status);
      }
    } catch (e) {
      setFormError(e instanceof AuthError ? e.message : problemMessage(e, 'Something went wrong. Please try again.'));
    } finally {
      setLoading(false);
    }
  }

  return {
    email,
    password,
    fieldErrors,
    formError,
    clearFormError,
    loading,
    setEmail,
    setPassword,
    submit,
  };
}
