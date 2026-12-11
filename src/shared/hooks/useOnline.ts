import { onlineManager } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void) => onlineManager.subscribe(onChange);
const isOnline = () => onlineManager.isOnline();

/** Whether the phone has internet. Re-renders when it changes. */
export function useOnline() {
  return useSyncExternalStore(subscribe, isOnline, () => true);
}
