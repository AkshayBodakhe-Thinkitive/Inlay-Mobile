import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { useLoadState } from '@/shared/hooks/useLoadState';

import { searchHospitals } from '../services/ehrService';
import { onboardingKeys } from './queryKeys';

const TYPING_PAUSE_MS = 300;

/** The hospitals on `systemId` matching what the patient types (searched once they pause). */
export function useHospitalSearch(systemId: string | undefined) {
  const [search, setSearch] = useState('');
  const [searched, setSearched] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setSearched(search.trim()), TYPING_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [search]);

  const query = useQuery({
    queryKey: onboardingKeys.hospitals(systemId ?? '', searched),
    queryFn: () => searchHospitals(systemId ?? '', searched),
    enabled: !!systemId,
    placeholderData: keepPreviousData,
  });

  return {
    search,
    setSearch,
    searched,
    hospitals: query.data?.hospitals ?? [],
    hasMore: query.data?.hasMore ?? false,
    ...useLoadState(query),
  };
}
