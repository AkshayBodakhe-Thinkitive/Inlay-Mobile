import { useCallback, useState } from 'react';

import { problemMessage } from '@/shared/api/problem';
import type { AccountStatus } from '@/shared/types/account';

import { resendCode, verifyCode } from '../services/authService';
import { AuthError, StepExpiredError } from '../types';
import { useCooldown } from './useCooldown';

/**
 * The 2FA code screen: the code emailed at sign-in, checked with `mfaToken`. `onDone` runs once
 * the patient is signed in, with where they belong. When the step expires, `expired` turns on
 * and only Back helps.
 */
export function useTwoFactor(mfaToken: string, onDone: (status: AccountStatus) => void) {
  const [code, setCode] = useState('');
  /** Under the code field: the code isn't six digits yet. */
  const [fieldError, setFieldError] = useState<string>();
  /** A refusal from the server, shown as a toast. */
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [expired, setExpired] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const cooldown = useCooldown();

  const clearError = useCallback(() => setError(undefined), []);

  function fail(e: unknown) {
    if (e instanceof StepExpiredError) setExpired(true);
    setError(e instanceof AuthError ? e.message : problemMessage(e, 'Something went wrong. Please try again.'));
  }

  async function submit(codeOverride?: string) {
    const value = codeOverride ?? code;
    if (loading || expired) return;
    setNotice(undefined);
    if (value.length !== 6) {
      setFieldError('Enter all six digits.');
      return;
    }

    setFieldError(undefined);
    setError(undefined);
    setLoading(true);
    try {
      onDone(await verifyCode(mfaToken, value));
    } catch (e) {
      setCode('');
      fail(e);
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    if (resending || cooldown.left > 0 || expired) return;
    setError(undefined);
    setFieldError(undefined);
    setNotice(undefined);
    setResending(true);
    try {
      await resendCode(mfaToken);
      setCode('');
      setNotice('We sent a new code. It can take a minute to arrive.');
      cooldown.restart();
    } catch (e) {
      fail(e);
    } finally {
      setResending(false);
    }
  }

  return {
    code,
    fieldError,
    error,
    clearError,
    notice,
    expired,
    loading,
    resending,
    wait: cooldown.left,
    setCode,
    submit,
    resend,
  };
}
