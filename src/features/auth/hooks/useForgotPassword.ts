import { useCallback, useState } from 'react';

import { problemMessage } from '@/shared/api/problem';

import { requestPasswordReset } from '../services/authService';
import { AuthError } from '../types';
import { emailError } from '../utils/validation';

/** Forgot password: the email to send a reset code to. `onSent` opens the code screen. */
export function useForgotPassword(initialEmail: string, onSent: (email: string) => void) {
  const [email, setEmail] = useState(initialEmail);
  const [fieldError, setFieldError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const clearFormError = useCallback(() => setFormError(undefined), []);

  async function submit() {
    if (loading) return;
    const found = emailError(email);
    setFieldError(found);
    setFormError(undefined);
    if (found) return;

    setLoading(true);
    try {
      await requestPasswordReset(email);
      onSent(email.trim());
    } catch (e) {
      setFormError(e instanceof AuthError ? e.message : problemMessage(e, 'Something went wrong. Please try again.'));
    } finally {
      setLoading(false);
    }
  }

  return { email, fieldError, formError, clearFormError, loading, setEmail, submit };
}
