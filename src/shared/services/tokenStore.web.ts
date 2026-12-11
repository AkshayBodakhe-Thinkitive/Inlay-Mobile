/*
 * Web build: the same API as tokenStore.ts, but in memory only. The browser has no Keychain, and
 * tokens for health data don't belong in localStorage, so a reload signs the API session out.
 */

let access: string | null = null;
let refresh: string | null = null;
let device: string | null = null;
let tenant: string | null = null;

export async function saveTokens(tokens: { access: string; refresh: string }) {
  access = tokens.access;
  refresh = tokens.refresh;
}

export async function getAccessToken() {
  return access;
}

export async function getRefreshToken() {
  return refresh;
}

export async function saveTenant(organizationId: string) {
  tenant = organizationId;
}

export async function getTenant() {
  return tenant;
}

export async function clearTokens() {
  access = null;
  refresh = null;
  tenant = null;
}

export async function getDeviceToken() {
  return device;
}

export async function saveDeviceToken(token: string) {
  device = token;
}
