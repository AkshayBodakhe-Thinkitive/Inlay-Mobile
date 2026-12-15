import { apiError } from '@/shared/api/apiError';
import { patientEhrConnectionsCreate } from '@/shared/api/generated/clients/patientEhrConnectionsCreate';
import { patientEhrConnectionsList } from '@/shared/api/generated/clients/patientEhrConnectionsList';
import { patientEhrConnectionsLoginCreate } from '@/shared/api/generated/clients/patientEhrConnectionsLoginCreate';
import { patientEhrConnectionsRetrieve } from '@/shared/api/generated/clients/patientEhrConnectionsRetrieve';
import { patientEhrRecordSyncRetrieve } from '@/shared/api/generated/clients/patientEhrRecordSyncRetrieve';
import { patientEhrSystemsHospitalsRetrieve } from '@/shared/api/generated/clients/patientEhrSystemsHospitalsRetrieve';
import { patientEhrSystemsList } from '@/shared/api/generated/clients/patientEhrSystemsList';
import type { Connection } from '@/shared/api/generated/types/Connection';
import type { ErrorEnvelope } from '@/shared/api/generated/types/ErrorEnvelope';
import type { RecordSync as ApiRecordSync } from '@/shared/api/generated/types/RecordSync';
import type { ReadyGroups } from '@/shared/api/generated/types/ReadyGroups';
import { USE_MOCK_EHR } from '@/shared/config/env';
import { finishMockStep } from '@/shared/mock/accountMocks';
import { delay } from '@/shared/utils/delay';

import { MOCK_HOSPITALS, MOCK_RECORD_SUMMARY, MOCK_SOURCES } from '../mock/onboardingMocks';
import {
  ConnectError,
  type EhrConnection,
  type HospitalSearch,
  type LoginLink,
  type RecordKind,
  type RecordSource,
  type RecordSync,
} from '../types';
import { totalRecords } from '../utils/recordShare';

/*
 * Connecting health records (patient-health-records in the API schema): pick the record system,
 * then the hospital; the patient logs in to the hospital's patient portal in the system browser,
 * and the app polls the connection until it is connected or failed. Then the first record pull
 * runs (record-sync). Follows USE_MOCK_EHR (the backend's EHR connection isn't working yet).
 */

/** The record systems the practice can read from, each marked connected when a hospital on it is. */
export async function getRecordSources(): Promise<RecordSource[]> {
  if (USE_MOCK_EHR) {
    await delay(300);
    return MOCK_SOURCES.map((s) => {
      const linked = mockConnections.find((c) => c.systemId === s.id && c.status === 'connected');
      return { ...s, connected: !!linked, ...(linked?.syncedAt ? { syncedAt: linked.syncedAt } : {}) };
    });
  }
  const [systems, connections] = await Promise.all([patientEhrSystemsList(), patientEhrConnectionsList()]);
  return systems.map((system) => {
    const linked = connections
      .map(toConnection)
      .filter((c) => c.systemId === system.id && c.status === 'connected');
    const syncedAt = linked.map((c) => c.syncedAt).find(Boolean) ?? undefined;
    return {
      id: system.id,
      name: system.name,
      description: SYSTEM_DESCRIPTION[system.ehr] ?? '',
      connected: linked.length > 0,
      ...(syncedAt ? { syncedAt } : {}),
    };
  });
}

/** Hospitals on a record system matching `search` (20 at most: more means "type more"). */
export async function searchHospitals(systemId: string, search: string): Promise<HospitalSearch> {
  const words = search.trim();
  if (USE_MOCK_EHR) {
    await delay(300);
    const linked = new Set(mockConnections.filter((c) => c.status === 'connected').map((c) => c.hospitalName));
    return {
      hospitals: MOCK_HOSPITALS.filter((h) => h.name.toLowerCase().includes(words.toLowerCase())).map(
        (h) => ({ ...h, alreadyConnected: linked.has(h.name) }),
      ),
      hasMore: false,
    };
  }
  const page = await patientEhrSystemsHospitalsRetrieve({
    path: { system_id: systemId },
    query: { search: words, limit: 20 },
  });
  return {
    hospitals: page.items.map((h) => ({
      id: h.id,
      name: h.name,
      place: [h.city, h.state].filter(Boolean).join(', '),
      ...(h.logo_url ? { logoUrl: h.logo_url } : {}),
      alreadyConnected: h.already_connected,
    })),
    hasMore: page.has_more,
  };
}

/** Starts connecting a hospital: the connection (pending) and its login page, valid 15 minutes. */
export async function startConnection(
  systemId: string,
  hospitalId: string,
  hospitalName: string,
): Promise<LoginLink> {
  if (USE_MOCK_EHR) {
    await delay(600);
    const connection: EhrConnection = {
      id: `mock-connection-${mockConnections.length + 1}`,
      systemId,
      hospitalName,
      status: 'pending',
      errorCode: null,
      syncedAt: null,
    };
    mockConnections.push(connection);
    return { connection, loginUrl: null };
  }
  try {
    const answer = await patientEhrConnectionsCreate({
      body: { system_id: systemId, hospital_id: hospitalId },
    });
    return { connection: toConnection(answer.connection), loginUrl: answer.login_url };
  } catch (e) {
    return alreadyConnected(e) ?? Promise.reject(refusal(e));
  }
}

/** A new login link for a connection that failed or needs reconnecting ("Try again"). */
export async function retryConnection(connectionId: string): Promise<LoginLink> {
  if (USE_MOCK_EHR) {
    await delay(600);
    const connection = mockConnections.find((c) => c.id === connectionId);
    if (!connection) throw new ConnectError(SOMETHING_WRONG);
    connection.status = 'pending';
    connection.errorCode = null;
    return { connection: { ...connection }, loginUrl: null };
  }
  try {
    const answer = await patientEhrConnectionsLoginCreate({ path: { connection_id: connectionId } });
    return { connection: toConnection(answer.connection), loginUrl: answer.login_url };
  } catch (e) {
    return alreadyConnected(e, connectionId) ?? Promise.reject(refusal(e));
  }
}

/** A connection's status, polled while the patient logs in at the hospital. */
export async function getConnection(connectionId: string): Promise<EhrConnection> {
  if (USE_MOCK_EHR) {
    await delay(1200);
    const connection = mockConnections.find((c) => c.id === connectionId);
    if (!connection) throw new ConnectError(SOMETHING_WRONG);
    // The mock patient always finishes the hospital login.
    connection.status = 'connected';
    connection.syncedAt = new Date().toISOString();
    finishMockStep('connect_records');
    return { ...connection };
  }
  return toConnection(await patientEhrConnectionsRetrieve({ path: { connection_id: connectionId } }));
}

/**
 * The first record pull, polled while "Building your record" is open. The mock pull is already
 * done: the screen paces the sample itself.
 */
export async function getRecordSync(): Promise<RecordSync> {
  if (USE_MOCK_EHR) {
    await delay(300);
    finishMockStep('building_record');
    return { ...MOCK_RECORD_SUMMARY, status: 'done', total: totalRecords(MOCK_RECORD_SUMMARY.kinds) };
  }
  return toRecordSync(await patientEhrRecordSyncRetrieve());
}

/** Why a hospital login failed, in the patient's words (the connection's error_code). */
export function connectionErrorText(code: string | null) {
  switch (code) {
    case 'login_cancelled':
      return 'You cancelled the login.';
    case 'link_expired':
      return 'The link expired. Try again.';
    case 'different_patient':
      return 'That’s a different patient portal account than before.';
    case 'ehr_account_in_use':
      return 'This patient portal account is already linked to another patient.';
    case 'ehr_unavailable':
    case 'ehr_error':
      return 'The hospital isn’t answering. Try again later.';
    case 'too_many_attempts':
      return TOO_MANY;
    default: // login_failed, code_rejected, patient_missing
      return 'The hospital didn’t complete the login. Try again.';
  }
}

// The mock patient's connections, kept for this app run.
const mockConnections: EhrConnection[] = [];

const SYSTEM_DESCRIPTION: Record<string, string> = {
  epic: 'Hospitals and clinics on Epic',
  oracle: 'Hospitals and clinics on Cerner',
  cerner: 'Hospitals and clinics on Cerner',
};

function toConnection(c: Connection): EhrConnection {
  return {
    id: c.id,
    systemId: c.system.id,
    hospitalName: c.hospital_name,
    status: c.status,
    errorCode: c.error_code,
    syncedAt: c.last_synced_at ?? c.connected_at ?? null,
  };
}

/** The record groups of "Your record is ready", in the order they land on screen. */
const GROUPS: { group: keyof ReadyGroups; key: string; label: string }[] = [
  { group: 'visits', key: 'Encounter', label: 'Visits' },
  { group: 'conditions', key: 'Condition', label: 'Conditions' },
  { group: 'medications', key: 'MedicationStatement', label: 'Medications' },
  { group: 'allergies', key: 'AllergyIntolerance', label: 'Allergies' },
  { group: 'lab_results', key: 'Observation.lab', label: 'Lab results' },
  { group: 'vitals', key: 'Observation.vital', label: 'Vitals' },
  { group: 'imaging', key: 'ImagingStudy', label: 'Imaging' },
  { group: 'other', key: 'Other', label: 'Other records' },
];

function toRecordSync(sync: ApiRecordSync): RecordSync {
  const kinds: RecordKind[] = GROUPS.map((g) => ({
    key: g.key,
    label: g.label,
    count: sync.groups[g.group] ?? 0,
  })).filter((k) => k.count > 0);
  return {
    status: sync.status,
    total: sync.records_total,
    providers: [...new Set(sync.connections.map((c) => c.hospital_name))],
    kinds,
  };
}

/**
 * 409 already_connected: the hospital is connected already, so there is nothing to log in to.
 * Undefined for any other error.
 */
function alreadyConnected(e: unknown, fallbackId?: string): Promise<LoginLink> | undefined {
  const error = apiError(e);
  if (error?.code !== 'already_connected') return undefined;
  const id = typeof error.meta?.connection_id === 'string' ? error.meta.connection_id : fallbackId;
  if (!id) return undefined;
  return patientEhrConnectionsRetrieve({ path: { connection_id: id } }).then((c) => ({
    connection: toConnection(c),
    loginUrl: null,
  }));
}

/** A refusal as a ConnectError to show, or the error itself when the server never answered. */
function refusal(e: unknown): unknown {
  const error: ErrorEnvelope | undefined = apiError(e);
  if (!error) return e;
  if (error.code === 'ehr_unavailable' || error.code === 'ehr_not_ready') {
    return new ConnectError('Connecting isn’t available right now. Please try again later.');
  }
  if (error.status === 429) return new ConnectError(TOO_MANY);
  return new ConnectError(error.detail || SOMETHING_WRONG);
}

const TOO_MANY = 'Too many tries. Wait a minute, then try again.';
const SOMETHING_WRONG = 'We couldn’t connect that hospital. Please try again.';
