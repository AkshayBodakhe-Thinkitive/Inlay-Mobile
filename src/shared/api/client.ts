import { onlineManager } from '@tanstack/react-query';
import { create } from 'axios';

import { getBaseUrl } from '@/shared/config/environments';
import { getAccessToken, getTenant, saveTenant } from '@/shared/services/tokenStore';

import { client as generatedClient } from './generated/.kubb/client';
import { userProfileRetrieve } from './generated/clients/userProfileRetrieve';

/** The one axios instance. Services call it only when mock mode is off. */
export const apiClient = create({
  baseURL: getBaseUrl(),
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
});

/*
 * The generated backend client (src/shared/api/generated, made by `yarn generate:api`) sends
 * through apiClient, so it uses the same environment base URL.
 *
 * `auth` adds the signed-in patient's access token, but only to endpoints whose schema asks for
 * a bearer token: sign-in, activation and 2FA are public and never get one (an expired token on
 * them would be refused). The Tenant-Name header is added below.
 * TODO (AUTH-06): refresh the access token when it expires, then retry once.
 */
generatedClient.setConfig({
  transport: apiClient,
  auth: async (scheme) =>
    scheme.type === 'http' && scheme.scheme === 'bearer'
      ? ((await getAccessToken()) ?? undefined)
      : undefined,
});

/*
 * The patient endpoints (/api/v1/patient/…) need the patient's practice in a Tenant-Name header
 * as well as the token. The generated client fills in only the first credential an endpoint
 * lists (the token), so the header is added here. Sign-in saves the practice; a session signed
 * in before that was saved looks it up once from the user profile.
 */
const PATIENT_API = '/api/v1/patient/';
let lookUp: Promise<string | null> | undefined;

function lookUpTenant() {
  lookUp ??= userProfileRetrieve()
    .then(async (profile) => {
      const id = profile.practice?.organization_id ?? null;
      if (id) await saveTenant(id);
      return id;
    })
    .catch(() => null)
    .finally(() => {
      lookUp = undefined;
    });
  return lookUp;
}

apiClient.interceptors.request.use(async (config) => {
  if (config.url?.includes(PATIENT_API) && !config.headers.has('Tenant-Name')) {
    const tenant = (await getTenant()) ?? (await lookUpTenant());
    if (tenant) config.headers.set('Tenant-Name', tenant);
  }
  return config;
});

// Any answer from the server proves the phone is online, whatever the network events said.
apiClient.interceptors.response.use((response) => {
  if (!onlineManager.isOnline()) onlineManager.setOnline(true);
  return response;
});
