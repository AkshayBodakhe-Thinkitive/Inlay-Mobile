import { useQuery } from '@tanstack/react-query';

import { QUERY_ROOTS } from '@/shared/api/queryKeys';
import { useLoadState } from '@/shared/hooks/useLoadState';

import { getPlanOffer } from '../services/planService';
import type { PlanQuestionnaire } from '../types';

/** "39 questions, about 5 minutes", or "12 of 39 answered" once started. */
export const questionnaireMeta = (q: PlanQuestionnaire) =>
  q.answered > 0
    ? `${q.answered} of ${q.total} answered`
    : `${q.total} ${q.total === 1 ? 'question' : 'questions'}, about ${q.minutes} ${q.minutes === 1 ? 'minute' : 'minutes'}`;

/**
 * The free Plan tab. `next` is the first questionnaire still open: the bottom button starts it,
 * and once none is left it reads "See what we found".
 */
export function usePlanOffer() {
  const query = useQuery({
    queryKey: [...QUERY_ROOTS.plan, 'offer'],
    queryFn: getPlanOffer,
  });
  const load = useLoadState(query);
  const data = query.data;
  const questionnaires = data?.questionnaires ?? [];
  const next = questionnaires.find((q) => !q.done);
  return {
    ...load,
    questionnaires,
    pastPlans: data?.pastPlans ?? [],
    /** Any questionnaire still open: the "First, answer these" card shows. */
    questionsOpen: !!next,
    next,
  };
}
