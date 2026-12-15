import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

/*
 * The hospital's patient-portal login opens in the system browser (ASWebAuthenticationSession on
 * iOS, Custom Tabs on Android), never a web view: hospitals block web views, and MyChart may hand
 * over to its own app.
 *
 * The backend's callback page says "Connected" or "Not connected". Once the backend's
 * EHR_APP_RETURN_URL is set to this link, the callback comes back to the app and the browser
 * closes by itself; until then the patient closes it. Either way the app then asks the backend.
 */
export const EHR_RETURN_URL = Linking.createURL('ehr-connect');

/** Opens the login page and resolves when the patient is back in the app. Never throws. */
export async function openHospitalLogin(url: string) {
  try {
    await WebBrowser.openAuthSessionAsync(url, EHR_RETURN_URL);
  } catch {
    // No auth session here (e.g. web over plain http): a normal browser tab still works.
    try {
      await WebBrowser.openBrowserAsync(url);
    } catch {
      // Nothing could open: the connection check that follows reports the login as not finished.
    }
  }
}
