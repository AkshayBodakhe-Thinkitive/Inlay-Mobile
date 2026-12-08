import { create } from 'axios';

import { getBaseUrl } from '@/shared/config/environments';

import { client as generatedClient } from './generated/.kubb/client';

/** The one axios instance. Services call it only when mock mode is off. */
export const apiClient = create({
  baseURL: getBaseUrl(),
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
});

/*
 * The generated backend client (src/shared/api/generated, made by `yarn generate:api`) sends
 * through apiClient, so it uses the same environment base URL and, later, the same auth.
 * TODO: add `auth` here (the access token, refreshed when it expires) once sign-in stores tokens,
 * as inlay-frontend does in its src/auth.tsx.
 */
generatedClient.setConfig({ transport: apiClient });
