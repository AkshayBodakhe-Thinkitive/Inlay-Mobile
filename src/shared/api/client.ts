import { onlineManager } from '@tanstack/react-query';
import { create, isAxiosError, type InternalAxiosRequestConfig } from 'axios';

import { getBaseUrl } from '@/shared/config/environments';
import { loadApiServer, saveApiServer } from '@/shared/services/apiServerSetting';
import { clearTokens, getTenant, saveTenant } from '@/shared/services/tokenStore';

import { client as generatedClient } from './generated/.kubb/client';
import { isConsentRequired, reportConsentRequired } from './consentGate';
import { userProfileRetrieve } from './generated/clients/userProfileRetrieve';
import { getFreshAccessToken, refreshAccessToken } from './tokenRefresh';

/** The one axios instance. Services call it only when mock mode is off. */
export const apiClient = create({
  // A base URL typed in for testing (setApiServer) wins over the environment's.
  baseURL: loadApiServer() ?? getBaseUrl(),
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
});

/** The backend the app talks to now, and the environment's own (.env) one. */
export function getApiServer() {
  return { current: apiClient.defaults.baseURL ?? getBaseUrl(), fallback: getBaseUrl() };
}

/**
 * TESTING ONLY (ENABLE_SERVER_SWITCH): points every call at another backend from now on, and on
 * later launches; null goes back to the environment's URL. Any saved sign-in is forgotten: its
 * tokens and practice belong to the old server.
 */
export async function setApiServer(url: string | null) {
  saveApiServer(url);
  apiClient.defaults.baseURL = url ?? getBaseUrl();
  await clearTokens();
}

/*
 * The generated backend client (src/shared/api/generated, made by `yarn generate:api`) sends
 * through apiClient, so it uses the same environment base URL.
 *
 * `auth` adds the signed-in patient's access token, but only to endpoints whose schema asks for
 * a bearer token: sign-in, activation and 2FA are public and never get one (an expired token on
 * them would be refused). A token about to expire is refreshed first (tokenRefresh.ts). The
 * Tenant-Name header is added below.
 */
generatedClient.setConfig({
  transport: apiClient,
  auth: async (scheme) =>
    scheme.type === 'http' && scheme.scheme === 'bearer'
      ? ((await getFreshAccessToken()) ?? undefined)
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

/*
 * A 401 on a signed-in call that the expiry check didn't predict (the token was revoked, or the
 * phone's clock is off): refresh the token once and send the request again. Auth calls are left
 * alone: their 401 means a wrong code or an expired step, not an expired session.
 *
 * The generated client resolves every status (it splits success from error itself), so its 401
 * arrives as a response; a direct apiClient call's 401 arrives as an error. Both come here.
 */
const AUTH_API = '/api/v1/auth/';
type RetriableConfig = InternalAxiosRequestConfig & { _authRetried?: boolean };

async function retryWithFreshToken(config: RetriableConfig | undefined) {
  if (
    !config ||
    config._authRetried ||
    config.url?.includes(AUTH_API) ||
    !config.headers.has('Authorization')
  ) {
    return undefined;
  }
  config._authRetried = true;
  const access = await refreshAccessToken();
  if (!access) return undefined; // offline, or the session ended (RootNavigator shows Session expired)
  config.headers.set('Authorization', `Bearer ${access}`);
  return apiClient.request(config);
}

apiClient.interceptors.response.use(
  async (response) => {
    // Any answer from the server proves the phone is online, whatever the network events said.
    if (!onlineManager.isOnline()) onlineManager.setOnline(true);
    if (response.status === 401) return (await retryWithFreshToken(response.config)) ?? response;
    // A legal document changed: RootNavigator opens the consent screen. The call still fails.
    if (isConsentRequired(response.status, response.data)) reportConsentRequired();
    return response;
  },
  async (error: unknown) => {
    if (isAxiosError(error) && error.response?.status === 401) {
      const retried = await retryWithFreshToken(error.config);
      if (retried) return retried;
    }
    if (isAxiosError(error) && isConsentRequired(error.response?.status, error.response?.data)) {
      reportConsentRequired();
    }
    throw error;
  },
);
