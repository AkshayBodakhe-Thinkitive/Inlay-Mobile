import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import { problemMessage } from '@/shared/api/problem';

import { getContactChoices, saveContactChoices } from '../services/onboardingService';
import type { ContactChoices } from '../types';
import { onboardingKeys } from './queryKeys';

const NONE: ContactChoices = { text: false, call: false, email: false };

/**
 * "Updates about your care". All three choices are optional, so submitting is always allowed.
 * Starts from the saved answer when there is one (a patient who came back to this step).
 */
export function useContactConsent(onSigned: () => void) {
  const saved = useQuery({ queryKey: onboardingKeys.contactChoices, queryFn: getContactChoices });
  // The patient's own ticks; until they tick something, the saved answer shows.
  const [edited, setEdited] = useState<ContactChoices>();
  const choices = edited ?? saved.data ?? NONE;
  const [formError, setFormError] = useState<string>();
  const [saving, setSaving] = useState(false);

  const toggle = (key: keyof ContactChoices) => setEdited({ ...choices, [key]: !choices[key] });

  async function submit() {
    if (saving) return;
    setSaving(true);
    setFormError(undefined);
    try {
      await saveContactChoices(choices);
      onSigned();
    } catch (e) {
      setFormError(problemMessage(e, 'Something went wrong. Please try again.'));
    } finally {
      setSaving(false);
    }
  }

  return { choices, formError, saving, toggle, submit };
}
