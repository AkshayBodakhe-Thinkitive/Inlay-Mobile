import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';

/*
 * "Face ID to open the app": the phone's own check (Face ID on an iPhone, the fingerprint or face
 * unlock an Android phone has). Nothing goes to the server: the check only lets the patient back
 * into a session that is already signed in. Needs a development build; Expo Go can't use Face ID.
 */

const android = Platform.OS === 'android';

/** The words for the phone's check, as the patient knows it. */
export const FaceIdWords = {
  name: android ? 'fingerprint or face unlock' : 'Face ID',
  setting: android ? 'Fingerprint or face to open the app' : 'Face ID to open the app',
  unlock: android ? 'Unlock' : 'Unlock with Face ID',
  notSetUpTitle: android ? 'Fingerprint or face unlock isn’t set up' : 'Face ID isn’t set up',
  notSetUp: android
    ? 'Set up a fingerprint or face unlock in your phone’s settings, then turn it on here.'
    : 'Set up Face ID in your phone’s settings, then turn it on here.',
} as const;

/** Whether this phone can check the patient: it has the hardware and a face or finger is set up. */
export async function faceIdAvailable(): Promise<boolean> {
  try {
    const [hardware, enrolled] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
    ]);
    return hardware && enrolled;
  } catch {
    return false;
  }
}

export type FaceIdResult =
  | { ok: true }
  /** `cancelled`: the patient closed the prompt. `unavailable`: turned off or locked on the phone. */
  | { ok: false; reason: 'cancelled' | 'unavailable' | 'failed' };

/** Asks the phone to check the patient. The password (Sign in) is the fallback, not the passcode. */
export async function checkFaceId(promptMessage: string): Promise<FaceIdResult> {
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel: 'Cancel',
      disableDeviceFallback: true,
      fallbackLabel: '',
    });
    if (result.success) return { ok: true };
    switch (result.error) {
      case 'user_cancel':
      case 'system_cancel':
      case 'app_cancel':
        return { ok: false, reason: 'cancelled' };
      case 'not_enrolled':
      case 'not_available':
      case 'passcode_not_set':
      case 'lockout':
        return { ok: false, reason: 'unavailable' };
      default:
        return { ok: false, reason: 'failed' };
    }
  } catch {
    return { ok: false, reason: 'failed' };
  }
}
