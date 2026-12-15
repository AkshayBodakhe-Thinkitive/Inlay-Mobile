import { File, Paths } from 'expo-file-system';

/*
 * TESTING ONLY: a backend base URL typed in on Activate your account (five taps on the title,
 * behind EXPO_PUBLIC_ENABLE_SERVER_SWITCH), used instead of the .env one. The dev backend is a
 * tunnel whose address changes, so testers can follow it without a new build. Only a URL, no
 * token or health data. Read synchronously so the API client starts with it.
 * The web build uses apiServerSetting.web.ts.
 */

const file = () => new File(Paths.document, 'api-server.json');

export function loadApiServer(): string | null {
  try {
    const f = file();
    if (!f.exists) return null;
    const url = JSON.parse(f.textSync()).url;
    return typeof url === 'string' && url ? url : null;
  } catch {
    return null;
  }
}

/** Saves the URL, or forgets it (null) so the .env one is used again. */
export function saveApiServer(url: string | null) {
  try {
    const f = file();
    if (!url) {
      if (f.exists) f.delete();
      return;
    }
    if (!f.exists) f.create();
    f.writeSync(JSON.stringify({ url }));
  } catch {
    // Not saving only means the next launch uses the .env URL again.
  }
}
