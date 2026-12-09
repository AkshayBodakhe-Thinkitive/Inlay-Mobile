import { useQuery } from '@tanstack/react-query';

import { QUERY_ROOTS } from '@/shared/api/queryKeys';

import { getCareCatalog } from '../services/careService';

/** "$39", "$1,299": whole dollars. */
export const formatPrice = (dollars: number) => `$${dollars.toLocaleString('en-US')}`;

/** The Care tab's categories. */
export function useCareCatalog() {
  const { data, isPending, isError } = useQuery({
    queryKey: [...QUERY_ROOTS.care, 'categories'],
    queryFn: getCareCatalog,
  });
  return { loading: isPending, failed: isError, categories: data?.categories ?? [] };
}
