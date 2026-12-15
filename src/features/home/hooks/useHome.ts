import { useQuery, useQueryClient } from '@tanstack/react-query';

import { QUERY_ROOTS } from '@/shared/api/queryKeys';
import { useLoadState } from '@/shared/hooks/useLoadState';

import { getHome } from '../services/homeService';

export function useHome() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: QUERY_ROOTS.home, queryFn: getHome });
  return {
    data: query.data,
    ...useLoadState(query),
    /** Pull to refresh: Home, the bell's count, and the patient's account (name, and what Profile shows). */
    refresh: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: QUERY_ROOTS.home }),
        client.invalidateQueries({ queryKey: QUERY_ROOTS.notifications }),
        client.invalidateQueries({ queryKey: QUERY_ROOTS.me }),
      ]),
  };
}
