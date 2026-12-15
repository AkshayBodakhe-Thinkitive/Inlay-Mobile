import { userProfileRetrieve } from '@/shared/api/generated/clients/userProfileRetrieve';
import type { Onboarding } from '@/shared/api/generated/types/Onboarding';
import type { PendingConsentRef } from '@/shared/api/generated/types/PendingConsentRef';
import { USE_MOCK_AUTH, USE_MOCK_EHR } from '@/shared/config/env';
import { getMockAccountStatus } from '@/shared/mock/accountMocks';
import type { AccountStatus, OnboardingStep } from '@/shared/types/account';
import { delay } from '@/shared/utils/delay';

/*
 * Where the signed-in patient belongs (setup step, consent screen or Home). Follows USE_MOCK_AUTH,
 * like the other patient-account calls: it needs the real sign-in's token.
 */

/** GET /user/profile/: the same `onboarding` and `pending_consents` the sign-in answer had. */
export async function getAccountStatus(): Promise<AccountStatus> {
  if (USE_MOCK_AUTH) {
    await delay(200);
    return getMockAccountStatus();
  }
  const profile = await userProfileRetrieve();
  return toAccountStatus(profile.onboarding, profile.pending_consents);
}

const STEPS: readonly OnboardingStep[] = [
  'confirm_details',
  'consent',
  'connect_records',
  'care_updates',
  'building_record',
];

const isStep = (code: unknown): code is OnboardingStep => STEPS.includes(code as OnboardingStep);

/**
 * The backend's `onboarding` and `pending_consents` (sign-in, profile, accepting consents). A
 * missing `onboarding` (a staff-style answer) counts as done; an unknown step starts setup at the top.
 */
export function toAccountStatus(
  onboarding: Onboarding | null | undefined,
  pending: PendingConsentRef[] | null | undefined,
): AccountStatus {
  const setup = USE_MOCK_EHR ? withoutMockedSteps(onboarding) : onboarding;
  const done = setup?.done ?? true;
  const step = setup?.step;
  return {
    onboardingDone: done,
    step: done ? null : isStep(step) ? step : 'confirm_details',
    // USE_MOCK_EHR: the consents are accepted on sample data, so the backend's list never empties.
    pendingConsents: (USE_MOCK_EHR ? [] : (pending ?? [])).map((p) => ({
      id: p.id,
      kind: p.kind,
      title: p.title,
      version: p.version,
      updated: p.updated,
    })),
  };
}

/** The setup steps that run on sample data under USE_MOCK_EHR. */
const MOCKED_STEPS: readonly OnboardingStep[] = [
  'consent',
  'connect_records',
  'care_updates',
  'building_record',
];

/**
 * USE_MOCK_EHR: the consents, the record connection and the contact choices run on sample data, so
 * the backend never sees them and keeps setup waiting. Counting those steps as done lets a relaunch
 * or a later sign-in reach Home (or "Is this you?" if that's still open) instead of starting setup
 * over. Without the per-step list, the backend's own answer stands.
 */
function withoutMockedSteps(onboarding: Onboarding | null | undefined) {
  if (!onboarding || onboarding.done || !onboarding.steps?.length) return onboarding;
  const open = onboarding.steps.filter(
    (s) => !s.done && !MOCKED_STEPS.includes(s.code as OnboardingStep),
  );
  const next = STEPS.find((code) => open.some((s) => s.code === code)) ?? open[0]?.code ?? null;
  return { done: next === null, step: next };
}
