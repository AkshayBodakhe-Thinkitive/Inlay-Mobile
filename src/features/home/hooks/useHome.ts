import { useQuery } from '@tanstack/react-query';

import { QUERY_ROOTS } from '@/shared/api/queryKeys';

import { getHome } from '../services/homeService';

export function useHome() {
  const { data, isError } = useQuery({ queryKey: QUERY_ROOTS.home, queryFn: getHome });
  return { data, error: isError ? 'We couldn’t load your record. Please try again.' : undefined };
}
