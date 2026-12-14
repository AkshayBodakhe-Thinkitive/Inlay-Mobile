import { File, Paths } from 'expo-file-system';

/*
 * Whether the patient turned on "Face ID to open the app". Only an on/off choice, no token or
 * health data. Read synchronously at launch so the app is locked from its first frame. Cleared on
 * Log out, so the next person to sign in on this phone starts with it off.
 * The web build uses faceIdSetting.web.ts.
 */

const file = () => new File(Paths.document, 'face-id.json');

export function loadFaceIdSetting(): boolean {
  try {
    const f = file();
    return f.exists && JSON.parse(f.textSync()).on === true;
  } catch {
    return false;
  }
}

export function saveFaceIdSetting(on: boolean) {
  try {
    const f = file();
    if (!on) {
      if (f.exists) f.delete();
      return;
    }
    if (!f.exists) f.create();
    f.writeSync(JSON.stringify({ on: true }));
  } catch {
    // Not saving only means the app opens without asking for Face ID.
  }
}
