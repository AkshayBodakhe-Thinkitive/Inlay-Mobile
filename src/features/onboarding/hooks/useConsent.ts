import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { problemMessage } from '@/shared/api/problem';
import { useLoadState } from '@/shared/hooks/useLoadState';

import { acceptConsents, getPendingConsents } from '../services/onboardingService';
import { ConsentOutdatedError } from '../types';
import { onboardingKeys } from './queryKeys';

/** The legal documents to accept, one checkbox each. `onSigned` runs once they are accepted. */
export function useConsent(onSigned: () => void) {
  const queryClient = useQueryClient();
  // Always fresh: the screen must show the versions that are current now.
  const query = useQuery({
    queryKey: onboardingKeys.pendingConsents,
    queryFn: getPendingConsents,
    staleTime: 0,
  });
  const docs = query.data ?? [];
  const [checked, setChecked] = useState<ReadonlySet<string>>(() => new Set());
  const [formError, setFormError] = useState<string>();
  const [saving, setSaving] = useState(false);

  const toggle = (id: string) => {
    setChecked((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
    setFormError(undefined);
  };

  async function submit() {
    if (saving || !query.data) return;
    if (docs.some((d) => !checked.has(d.id))) {
      setFormError(docs.length > 1 ? 'Tick each box to agree first.' : 'Tick the box to agree first.');
      return;
    }
    setSaving(true);
    setFormError(undefined);
    try {
      // Nothing pending (accepted on another phone): just move on.
      if (docs.length > 0) await acceptConsents(docs);
      onSigned();
    } catch (e) {
      if (e instanceof ConsentOutdatedError) {
        // A newer version was published while the screen was open: show it and ask again.
        setChecked(new Set());
        await queryClient.invalidateQueries({ queryKey: onboardingKeys.pendingConsents });
        setFormError('We just updated these documents. Read them and agree again.');
      } else {
        setFormError(problemMessage(e, 'Something went wrong. Please try again.'));
      }
    } finally {
      setSaving(false);
    }
  }

  return { docs, ...useLoadState(query), checked, formError, saving, toggle, submit };
}
