/*
 * The ONLY file that reads process.env. Everything else imports from here.
 *
 * Every key is written out in full as `process.env.EXPO_PUBLIC_<NAME>`. Expo replaces that
 * exact text with the value at build time. A computed name such as `process.env[key]` (or
 * destructuring `process.env`) is NOT replaced and resolves to undefined at runtime.
 *
 * These values are baked into the app bundle and readable by anyone with the app:
 * never put secrets, API keys or tokens in an EXPO_PUBLIC_ variable.
 *
 * A boolean is on only when the value is exactly the string 'true'. A missing or
 * misspelled value counts as false, so a feature is off unless someone turns it on.
 */

/* ---------------------------------- environment ---------------------------------- */

/** Which environment a fresh install starts on: dev | qa | uat | production. Read by environments.ts. */
export const DEFAULT_ENV = process.env.EXPO_PUBLIC_DEFAULT_ENV;

/** API base URLs, one per environment. Read by environments.ts, which supplies fallbacks. */
export const API_BASE_URL_DEV = process.env.EXPO_PUBLIC_API_BASE_URL_DEV;
export const API_BASE_URL_QA = process.env.EXPO_PUBLIC_API_BASE_URL_QA;
export const API_BASE_URL_UAT = process.env.EXPO_PUBLIC_API_BASE_URL_UAT;
export const API_BASE_URL_PROD = process.env.EXPO_PUBLIC_API_BASE_URL_PROD;

/* ------------------------------------- mock mode ------------------------------------ */

/**
 * Mock mode: services return sample data from each feature's `mock/` folder and never touch
 * the network. Only service functions read this flag; screens, hooks and the store don't know
 * about it. It exists because the backend isn't built yet. Remove it, and the mock folders,
 * once every feature has a real API.
 */
export const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK === 'true';

/**
 * Mock mode for sign-in (activate, create password, sign in, 2FA, forgot password) and for the
 * patient's own details (who they are, their doctor and practice), so these can run against the
 * real backend while every other feature stays on sample data. The details share the switch
 * because they need a real sign-in, and so do the setup steps (consents, record connections, care
 * updates, the record build): the backend tracks them, so they must reach the real server whenever
 * sign-in does. When the key is missing it follows USE_MOCK. Only the auth and patient-account
 * services read it. Remove it together with USE_MOCK.
 */
export const USE_MOCK_AUTH =
  process.env.EXPO_PUBLIC_USE_MOCK_AUTH === undefined
    ? USE_MOCK
    : process.env.EXPO_PUBLIC_USE_MOCK_AUTH === 'true';

/**
 * Mock mode for the setup steps the backend can't finish yet, so they stay on sample data while
 * sign-in and "Is this you?" use the real backend: the consent screen (and the legal documents),
 * connecting health records (record systems, hospital search, the hospital login, the first record
 * pull), Updates about your care (and the messaging terms), and the connected record systems on
 * Profile. On, the backend's consent, connect_records, care_updates and building_record steps and
 * its pending consents count as done, and a consent_required answer doesn't open the consent
 * screen (accepting on sample data can't clear it). When the key is missing it follows
 * USE_MOCK_AUTH. Only services and the consent gate read it. Remove it once the backend's setup
 * works.
 */
export const USE_MOCK_EHR =
  process.env.EXPO_PUBLIC_USE_MOCK_EHR === undefined
    ? USE_MOCK_AUTH
    : process.env.EXPO_PUBLIC_USE_MOCK_EHR === 'true';

/**
 * Mock mode for the patient's record and medicines: the Home cards (next appointment, outside
 * visits, medicines), the Record tab's sections, items, item details and timeline, and the
 * medicines with the patient's answers. When the key is missing it follows USE_MOCK_AUTH (they
 * need the real sign-in's token). Biomarkers and imaging report pages aren't covered: their
 * patient APIs aren't in the app yet, so they stay on USE_MOCK. Only the home, record and
 * medication services read it. Remove it together with USE_MOCK.
 */
export const USE_MOCK_RECORD =
  process.env.EXPO_PUBLIC_USE_MOCK_RECORD === undefined
    ? USE_MOCK_AUTH
    : process.env.EXPO_PUBLIC_USE_MOCK_RECORD === 'true';

/* ----------------------------------- feature flags ---------------------------------- */

/**
 * Shows the "Face ID to open the app" switch on Profile, the only way to turn the Face ID lock on.
 * Off, nobody can turn it on, so the lock never shows. Checked only at that row on the Profile
 * screen. Remove once Face ID has been tested on phones and the switch is always shown.
 */
export const ENABLE_FACE_ID_SIGN_IN = process.env.EXPO_PUBLIC_ENABLE_FACE_ID_SIGN_IN === 'true';

/**
 * TESTING ONLY: five taps on the "Activate your account" title open a sheet to type the backend's
 * base URL, used instead of the .env one until it's reset (the dev backend is a tunnel whose
 * address changes). Checked only on that screen. Must be off in qa, uat and production builds:
 * it would let anyone with the phone point the app at another server.
 */
export const ENABLE_SERVER_SWITCH = process.env.EXPO_PUBLIC_ENABLE_SERVER_SWITCH === 'true';
