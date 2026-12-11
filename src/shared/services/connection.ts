import { onlineManager } from '@tanstack/react-query';
import { getNetworkStateAsync, type NetworkState } from 'expo-network';

/*
 * Whether the phone has internet. TanStack Query's onlineManager holds the answer (queryClient.ts
 * keeps it up to date), so the app and the data loading agree.
 *
 * Only "connected to a network" counts. `isInternetReachable` is left out: on Android it waits for
 * the system's own internet check, which emulators and some Wi-Fi networks never pass, so the app
 * would stay "offline" with a working connection. A network without internet still shows as
 * "Can't reach the server" when a request fails. An unknown state counts as online.
 */

export const isConnected = (state: NetworkState) => state.isConnected !== false;

/** Asks the phone again (a Try again button) and returns whether it's online. */
export async function checkConnection(): Promise<boolean> {
  try {
    const online = isConnected(await getNetworkStateAsync());
    onlineManager.setOnline(online);
    return online;
  } catch {
    return onlineManager.isOnline();
  }
}
