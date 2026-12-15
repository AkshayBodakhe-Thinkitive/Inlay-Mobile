/*
 * Where a signed-in patient belongs: in first-time setup (at which step), on the consent screen
 * (a legal document changed), or on Home. Every sign-in answer carries it, and GET /user/profile/
 * returns the same later, so a relaunch resumes at the right place.
 */

/** The first-time setup steps, in order. The backend works out which one is next. */
export type OnboardingStep =
  | 'confirm_details'
  | 'consent'
  | 'connect_records'
  | 'care_updates'
  | 'building_record';

/** A legal document the patient still has to accept (without its text). */
export type PendingConsent = {
  id: string;
  /** ehr_authorization, privacy_policy, terms_of_service, lab_request_terms, … */
  kind: string;
  title: string;
  version: number;
  /** An older version was accepted: "We updated our privacy policy". */
  updated: boolean;
};

export type AccountStatus = {
  /** Setup is finished for good: never show it again. */
  onboardingDone: boolean;
  /** The setup screen to open while setup isn't done. */
  step: OnboardingStep | null;
  /** Documents to accept before using the app. */
  pendingConsents: PendingConsent[];
};
