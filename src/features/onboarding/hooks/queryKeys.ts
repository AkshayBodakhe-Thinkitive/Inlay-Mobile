import { QUERY_ROOTS } from '@/shared/api/queryKeys';

export const onboardingKeys = {
  pendingConsents: [...QUERY_ROOTS.consents, 'pending'] as const,
  contactChoices: [...QUERY_ROOTS.consents, 'communication'] as const,
  sources: [...QUERY_ROOTS.connections, 'sources'] as const,
  hospitals: (systemId: string, search: string) =>
    [...QUERY_ROOTS.connections, 'hospitals', systemId, search] as const,
  recordSync: [...QUERY_ROOTS.connections, 'record-sync'] as const,
};
