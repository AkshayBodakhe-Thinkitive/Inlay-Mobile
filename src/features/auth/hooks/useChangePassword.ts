import { useState } from 'react';

import { problemMessage } from '@/shared/api/problem';

import { changePassword } from '../services/authService';
import { ChangePasswordError } from '../types';
import { confirmError, newPasswordError } from '../utils/validation';

type Errors = { current?: string; password?: string; confirm?: string; form?: string };

/**
 * The Change password sheet: the current password, a new one with the same rules as activation,
 * and its confirmation. `onDone` runs once the server accepts it.
 */
export function useChangePassword(onDone: () => void) {
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  function reset() {
    setCurrent('');
    setPassword('');
    setConfirm('');
    setErrors({});
  }

  async function submit() {
    if (loading) return;
    const found: Errors = {
      current: current ? undefined : 'Enter your current password.',
      password: newPasswordError(password),
      confirm: confirmError(password, confirm),
    };
    setErrors(found);
    if (found.current || found.password || found.confirm) return;

    setLoading(true);
    try {
      await changePassword(current, password);
      reset();
      onDone();
    } catch (e) {
      setErrors(
        e instanceof ChangePasswordError
          ? { [e.field]: e.message }
          : { form: problemMessage(e, 'Something went wrong. Please try again.') },
      );
    } finally {
      setLoading(false);
    }
  }

  return { current, password, confirm, errors, loading, setCurrent, setPassword, setConfirm, submit, reset };
}
