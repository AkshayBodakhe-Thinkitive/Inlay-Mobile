import { apiClient } from '@/shared/api/client';
import { patientEhrConnectionsList } from '@/shared/api/generated/clients/patientEhrConnectionsList';
import { userProfileRetrieve } from '@/shared/api/generated/clients/userProfileRetrieve';
import type { Connection } from '@/shared/api/generated/types/Connection';
import { USE_MOCK, USE_MOCK_AUTH, USE_MOCK_EHR } from '@/shared/config/env';
import { delay } from '@/shared/utils/delay';

import { MOCK_CONNECTIONS, MOCK_ME, mockSharing } from '../mock/profileMocks';
import type { Connections, Me, RecordConnection, RecordExport, Sharing } from '../types';

/*
 * Paths and shapes follow the Milestone 1 contract (docs/BE_docs/milestone-1-api-reference.md,
 * "Account and profile" and "Consent and sharing"). What the backend has follows USE_MOCK_AUTH,
 * like the other patient-account calls (it needs the real sign-in's token): the photo. The
 * connected record systems follow USE_MOCK_EHR, like connecting them in setup. Membership,
 * sharing and the export aren't in the backend yet and check USE_MOCK. The patient's name, email,
 * doctor and practice: see shared/services/patientService.
 */

/**
 * ME-01: the account state. The photo is real (`photo_url` on GET /user/profile/); membership
 * and sharing aren't in the backend yet.
 */
export async function getMe(): Promise<Me> {
  const [me, photoUrl] = await Promise.all([getAccountState(), getPhotoUrl()]);
  return photoUrl === undefined ? me : { ...me, photoUrl };
}

async function getAccountState(): Promise<Me> {
  if (USE_MOCK) {
    await delay(300);
    return { ...MOCK_ME, sharing: { enabled: mockSharing.enabled } };
  }
  const { data } = await apiClient.get<Me>('/api/me');
  return data;
}

/** A signed link that works for 15 minutes, null when there's no photo, undefined in mock mode. */
async function getPhotoUrl(): Promise<string | null | undefined> {
  if (USE_MOCK_AUTH) return undefined;
  const profile = await userProfileRetrieve();
  return profile.photo_url ?? null;
}

/**
 * ME-03: the record systems and devices the record is read from. The record systems are the
 * patient's hospital connections (GET /patient/ehr/connections/); devices aren't built (Terra).
 */
export async function getConnections(): Promise<Connections> {
  if (USE_MOCK_EHR) {
    await delay(300);
    // With sharing off nothing is collected, so nothing is listed as connected.
    return mockSharing.enabled ? MOCK_CONNECTIONS : { records: [], devices: [] };
  }
  const connections = await patientEhrConnectionsList();
  return { records: connections.map(toRecordConnection), devices: [] };
}

const CONNECTION_STATUS: Record<Connection['status'], RecordConnection['status']> = {
  connected: 'connected',
  pending: 'syncing',
  needs_reconnect: 'error',
  error: 'error',
};

function toRecordConnection(c: Connection): RecordConnection {
  return {
    id: c.id,
    name: c.hospital_name || c.system.name,
    system: c.system.name,
    status: CONNECTION_STATUS[c.status] ?? 'error',
    syncedAt: c.last_synced_at ?? null,
  };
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
