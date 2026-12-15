import Constants from 'expo-constants';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

import type { Device as ConsentDevice } from '@/shared/api/generated/types/Device';

/**
 * The phone, as kept with an accepted consent ("iPhone 16", "iOS 18.2", "1.4.0"). Supporting proof
 * only: the server doesn't check it. Web has no platform value, so it sends only what it knows.
 */
export function deviceInfo(): ConsentDevice {
  const os = [Device.osName, Device.osVersion].filter(Boolean).join(' ');
  return {
    ...(Platform.OS === 'ios' || Platform.OS === 'android' ? { platform: Platform.OS } : {}),
    model: (Device.modelName ?? '').slice(0, 100),
    os_version: os.slice(0, 50),
    app_version: (Constants.expoConfig?.version ?? '').slice(0, 50),
  };
}
