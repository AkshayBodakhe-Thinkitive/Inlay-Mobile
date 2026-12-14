/*
 * Web build: the same as faceIdSetting.ts, kept in localStorage since expo-file-system has no web
 * support. A browser has no Face ID, so in practice it stays off there.
 */

const KEY = 'inlay.faceId';

export function loadFaceIdSetting(): boolean {
  try {
    return globalThis.localStorage?.getItem(KEY) === 'on';
  } catch {
    return false;
  }
}

export function saveFaceIdSetting(on: boolean) {
  try {
    if (on) globalThis.localStorage?.setItem(KEY, 'on');
    else globalThis.localStorage?.removeItem(KEY);
  } catch {
    // Private mode or storage full: the app opens without the lock.
  }
}
