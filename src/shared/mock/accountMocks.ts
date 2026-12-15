import { loadSession } from '@/shared/services/sessionStore';
import type { AccountStatus, OnboardingStep } from '@/shared/types/account';

/*
 * The mock patient's setup progress, as the server would keep it. A mock sign-in finds setup done;
 * a mock activation starts it, and each mock setup call moves it on. It lives in memory, so a
 * relaunch in the middle of setup starts it again at "Is this you?".
 */
const STEPS: OnboardingStep[] = [
  'confirm_details',
  'consent',
  'connect_records',
  'care_updates',
  'building_record',
];

let status: AccountStatus | undefined;

function current(): AccountStatus {
  status ??=
    loadSession() === 'onboarding'
      ? { onboardingDone: false, step: 'confirm_details', pendingConsents: [] }
      : { onboardingDone: true, step: null, pendingConsents: [] };
  return status;
}

export const getMockAccountStatus = (): AccountStatus => ({
  ...current(),
  pendingConsents: [...current().pendingConsents],
});

/** Setup now waits at `step`; null finishes it. */
export function setMockOnboardingStep(step: OnboardingStep | null) {
  status = { onboardingDone: step === null, step, pendingConsents: [] };
}

/** The patient finished `step`: setup moves on to the next one, if it was waiting there. */
export function finishMockStep(step: OnboardingStep) {
  if (current().step !== step) return;
  setMockOnboardingStep(STEPS[STEPS.indexOf(step) + 1] ?? null);
}
