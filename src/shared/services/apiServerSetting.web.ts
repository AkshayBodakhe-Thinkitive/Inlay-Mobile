/*
 * Web build: the same as apiServerSetting.ts (testing only), kept in localStorage since
 * expo-file-system has no web support.
 */

const KEY = 'inlay.apiServer';

export function loadApiServer(): string | null {
  try {
    return globalThis.localStorage?.getItem(KEY) || null;
  } catch {
    return null;
  }
}

export function saveApiServer(url: string | null) {
  try {
    if (url) globalThis.localStorage?.setItem(KEY, url);
    else globalThis.localStorage?.removeItem(KEY);
  } catch {
    // Private mode or storage full: the .env URL is used.
  }
}
