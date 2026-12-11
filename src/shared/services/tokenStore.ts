import * as SecureStore from 'expo-secure-store';

/*
 * The signed-in patient's tokens, kept in the Keychain (iOS) / Keystore (Android) and never in
 * plain files. Only the auth service writes them; the API client reads the access token.
 * The web build uses tokenStore.web.ts.
 *
 * The 2FA device token is kept apart: it marks this phone as trusted for 7 days, so it
 * survives Log out and the next sign-in can skip the code.
 */

const ACCESS = 'inlay.access';
const REFRESH = 'inlay.refresh';
const DEVICE = 'inlay.device';
const TENANT = 'inlay.tenant';

// Readable only on this device, and only after the phone has been unlocked once since boot.
const options: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
};

// The Keychain is slow to read, so the access token and practice are also held in memory once known.
let access: string | null | undefined;
let tenant: string | null | undefined;

export async function saveTokens(tokens: { access: string; refresh: string }) {
  await SecureStore.setItemAsync(ACCESS, tokens.access, options);
  await SecureStore.setItemAsync(REFRESH, tokens.refresh, options);
  access = tokens.access;
}

export async function getAccessToken(): Promise<string | null> {
  if (access === undefined) access = await read(ACCESS);
  return access;
}

export const getRefreshToken = () => read(REFRESH);

/**
 * The signed-in patient's practice (its organization ID). The patient endpoints need it as the
 * Tenant-Name header. Sign-in returns it; it is forgotten with the tokens.
 */
export async function saveTenant(organizationId: string) {
  await SecureStore.setItemAsync(TENANT, organizationId, options);
  tenant = organizationId;
}

export async function getTenant(): Promise<string | null> {
  if (tenant === undefined) tenant = await read(TENANT);
  return tenant;
}

/** Forgets the session's tokens and practice. The device token stays (see above). */
export async function clearTokens() {
  access = null;
  tenant = null;
  await Promise.all([remove(ACCESS), remove(REFRESH), remove(TENANT)]);
}

export const getDeviceToken = () => read(DEVICE);

export const saveDeviceToken = (token: string) => SecureStore.setItemAsync(DEVICE, token, options);

// A store that can't be read (rare: a restored backup on a new phone) counts as empty.
async function read(key: string) {
  try {
    return await SecureStore.getItemAsync(key, options);
  } catch {
    return null;
  }
}

async function remove(key: string) {
  try {
    await SecureStore.deleteItemAsync(key, options);
  } catch {
    // Already gone.
  }
}
