import { useCallback, useState } from 'react';

import { problemMessage } from '@/shared/api/problem';

import { activateAccount } from '../services/authService';
import { AuthError, type ActivationResult } from '../types';
import { validateActivation, type ActivationFieldErrors } from '../utils/validation';

/** `onSuccess` gets where the verified invitation leads, with the email as typed. */
export function useActivateAccount(onSuccess: (result: ActivationResult, email: string) => void) {
  const [email, setEmail] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [code, setCode] = useState('');
  const [fieldErrors, setFieldErrors] = useState<ActivationFieldErrors>({});
  const [formError, setFormError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const clearFormError = useCallback(() => setFormError(undefined), []);

  async function submit(codeOverride?: string) {
    if (loading) return;
    const fields = { email, dateOfBirth, code: codeOverride ?? code };
    const errors = validateActivation(fields);
    setFieldErrors(errors);
    setFormError(undefined);
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      const result = await activateAccount(fields);
      onSuccess(result, email.trim());
    } catch (e) {
      setCode('');
      setFormError(
        e instanceof AuthError ? e.message : problemMessage(e, 'Something went wrong. Please try again.'),
      );
    } finally {
      setLoading(false);
    }
  }

  return {
    email,
    dateOfBirth,
    code,
    fieldErrors,
    formError,
    clearFormError,
    loading,
    setEmail,
    setDateOfBirth,
    setCode,
    submit,
  };
}
