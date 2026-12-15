/*
 * Until the current legal documents are accepted, the patient endpoints answer 403
 * consent_required (a new version was published while the patient was signed in). The API client
 * reports it here, and RootNavigator opens the consent screen.
 */
import { USE_MOCK_EHR } from '@/shared/config/env';

type Listener = () => void;

const listeners = new Set<Listener>();

/** Runs `listener` on every consent_required answer. Returns the unsubscribe. */
export function onConsentRequired(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function reportConsentRequired() {
  // USE_MOCK_EHR: the consent screen accepts on sample data, which can't clear the backend's
  // consent_required, so opening it would loop. The call just fails instead.
  if (USE_MOCK_EHR) return;
  listeners.forEach((listener) => listener());
}

/** True for a 403 consent_required body. */
export function isConsentRequired(status: number | undefined, data: unknown) {
  return (
    status === 403 &&
    typeof data === 'object' &&
    data !== null &&
    (data as { code?: unknown }).code === 'consent_required'
  );
}
