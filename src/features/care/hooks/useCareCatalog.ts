import { useQuery } from '@tanstack/react-query';

import { QUERY_ROOTS } from '@/shared/api/queryKeys';
import { useLoadState } from '@/shared/hooks/useLoadState';

import { getCareCatalog } from '../services/careService';

/** "$39", "$1,299": whole dollars. */
export const formatPrice = (dollars: number) => `$${dollars.toLocaleString('en-US')}`;

/** The Care tab's categories. */
export function useCareCatalog() {
  const query = useQuery({
    queryKey: [...QUERY_ROOTS.care, 'categories'],
    queryFn: getCareCatalog,
  });
  return { ...useLoadState(query), categories: query.data?.categories ?? [] };
}
