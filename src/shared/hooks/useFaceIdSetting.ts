import { useSyncExternalStore } from 'react';

import { loadFaceIdSetting, saveFaceIdSetting } from '@/shared/services/faceIdSetting';

/* One copy of the choice for the whole app: Profile's switch writes it, the lock reads it. */

let on = loadFaceIdSetting();
const listeners = new Set<() => void>();

export function setFaceIdSetting(next: boolean) {
  if (next === on) return;
  on = next;
  saveFaceIdSetting(next);
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const read = () => on;

/** Whether "Face ID to open the app" is on. */
export function useFaceIdSetting() {
  return useSyncExternalStore(subscribe, read, read);
}
