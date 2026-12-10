import { apiClient } from '@/shared/api/client';
import { USE_MOCK } from '@/shared/config/env';
import { delay } from '@/shared/utils/delay';

import { MOCK_CARE_TEAM, MOCK_CONNECTIONS, MOCK_ME, mockSharing } from '../mock/profileMocks';
import type { CareTeam, Connections, Me, RecordExport, Sharing } from '../types';

/*
 * Each function checks USE_MOCK first. Paths and shapes follow the Milestone 1 contract
 * (docs/BE_docs/milestone-1-api-reference.md, "Account and profile" and "Consent and sharing").
 */

/** ME-01: who the patient is. */
export async function getMe(): Promise<Me> {
  if (USE_MOCK) {
    await delay(300);
    return { ...MOCK_ME, sharing: { enabled: mockSharing.enabled } };
  }
  const { data } = await apiClient.get<Me>('/api/me');
  return data;
}

/** ME-02: the patient's physician and practice. */
export async function getCareTeam(): Promise<CareTeam> {
  if (USE_MOCK) {
    await delay(300);
    return MOCK_CARE_TEAM;
  }
  const { data } = await apiClient.get<CareTeam>('/api/me/care-team');
  return data;
}

/** ME-03: the record systems and devices the record is read from. */
export async function getConnections(): Promise<Connections> {
  if (USE_MOCK) {
    await delay(300);
    // With sharing off nothing is collected, so nothing is listed as connected.
    return mockSharing.enabled ? MOCK_CONNECTIONS : { records: [], devices: [] };
  }
  const { data } = await apiClient.get<Connections>('/api/me/connections');
  return data;
}

/** ME-04: emails the patient a copy of their record. */
export async function requestRecordExport(): Promise<RecordExport> {
  if (USE_MOCK) {
    await delay(600);
    return { requestId: 'exp_mock', status: 'queued', emailTo: 'o•••@example.com' };
  }
  const { data } = await apiClient.post<RecordExport>('/api/me/record-export', { format: 'pdf' });
  return data;
}

/** CON-01: whether Inlay is collecting the patient's records. */
export async function getSharing(): Promise<Sharing> {
  if (USE_MOCK) {
    await delay(300);
    return { ...mockSharing };
  }
  const { data } = await apiClient.get<{ sharing: Sharing }>('/api/me/consent');
  return data.sharing;
}

/** CON-02: stops collecting the patient's records. What's collected stays. */
export async function withdrawSharing(): Promise<{ withdrawnAt: string }> {
  if (USE_MOCK) {
    await delay(700);
    const withdrawnAt = new Date().toISOString();
    Object.assign(mockSharing, { enabled: false, withdrawnAt });
    return { withdrawnAt };
  }
  const { data } = await apiClient.post<{ withdrawnAt: string; collection: 'stopped' }>(
    '/api/me/consent/withdraw',
    {},
  );
  return data;
}
