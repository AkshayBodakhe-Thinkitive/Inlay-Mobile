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
 * because they need a real sign-in. When the key is missing it follows USE_MOCK. Only the auth
 * and patient services read it. Remove it together with USE_MOCK.
 */
export const USE_MOCK_AUTH =
  process.env.EXPO_PUBLIC_USE_MOCK_AUTH === undefined
    ? USE_MOCK
    : process.env.EXPO_PUBLIC_USE_MOCK_AUTH === 'true';

/* ----------------------------------- feature flags ---------------------------------- */

/**
 * Shows the "Face ID to open the app" switch on Profile, the only way to turn the Face ID lock on.
 * Off, nobody can turn it on, so the lock never shows. Checked only at that row on the Profile
 * screen. Remove once Face ID has been tested on phones and the switch is always shown.
 */
export const ENABLE_FACE_ID_SIGN_IN = process.env.EXPO_PUBLIC_ENABLE_FACE_ID_SIGN_IN === 'true';
