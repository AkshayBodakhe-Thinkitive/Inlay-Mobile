import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';

import { problemMessage } from '@/shared/api/problem';
import { QUERY_ROOTS } from '@/shared/api/queryKeys';
import { useLoadState } from '@/shared/hooks/useLoadState';

import { answerMedication, getMedication, getMedications } from '../services/medicationService';
import type { MedicineAnswer } from '../types';
import { differs } from '../utils/medicines';

export const medicationKeys = {
  list: [...QUERY_ROOTS.medications, 'list'] as const,
  one: (id: string) => [...QUERY_ROOTS.medications, 'one', id] as const,
};

/**
 * Saves what the patient takes. Once saved, every medicines query and Home (its medicines card)
 * refetch, and the returned promise waits for that, so the screen shows the answer when it resolves.
 */
function useAnswerMedication() {
  const queryClient = useQueryClient();
  const { mutateAsync } = useMutation({
    mutationFn: ({ id, answer }: { id: string; answer: MedicineAnswer }) =>
      answerMedication(id, answer),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: QUERY_ROOTS.medications }),
        queryClient.invalidateQueries({ queryKey: QUERY_ROOTS.home }),
      ]),
  });
  return mutateAsync;
}

export function useMedications() {
  const query = useQuery({
    queryKey: medicationKeys.list,
    queryFn: getMedications,
  });
  const load = useLoadState(query);
  const items = query.data;
  const save = useAnswerMedication();
  // Medicines answered on this screen keep their place in "Action needed", so a card the patient
  // answers stays where it is instead of jumping to another chip.
  const [answeredHere, setAnsweredHere] = useState<string[]>([]);
  const [saveError, setSaveError] = useState<string>();

  // The backend says which to ask about (`needsAnswer`); mock data works it out from the lists.
  const needs = (items ?? [])
    .filter((m) =>
      answeredHere.includes(m.id)
        ? differs(m) || !!m.needsAnswer
        : (m.needsAnswer ?? (differs(m) && !m.answer)),
    )
    .map((m) => m.id);

  const answer = useCallback(
    async (id: string, a: MedicineAnswer) => {
      setAnsweredHere((ids) => (ids.includes(id) ? ids : [...ids, id]));
      setSaveError(undefined);
      try {
        await save({ id, answer: a });
      } catch (e) {
        setSaveError(problemMessage(e, 'We couldn’t save your answer. Please try again.'));
      }
    },
    [save],
  );

  return { items, needs, ...load, answer, saveError };
}

export function useMedication(id: string) {
  const query = useQuery({
    queryKey: medicationKeys.one(id),
    // TanStack Query won't cache undefined (an unknown id), so store null.
    queryFn: async () => (await getMedication(id)) ?? null,
  });
  const load = useLoadState(query);
  const save = useAnswerMedication();

  const answer = useCallback((a: MedicineAnswer) => save({ id, answer: a }).then(() => {}), [id, save]);

  return { item: query.data ?? undefined, ...load, answer };
}
