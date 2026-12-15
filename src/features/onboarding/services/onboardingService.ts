import { apiError } from '@/shared/api/apiError';
import { apiClient } from '@/shared/api/client';
import { patientCommunicationConsentCreate } from '@/shared/api/generated/clients/patientCommunicationConsentCreate';
import { patientCommunicationConsentRetrieve } from '@/shared/api/generated/clients/patientCommunicationConsentRetrieve';
import { patientConsentsCreate } from '@/shared/api/generated/clients/patientConsentsCreate';
import { patientConsentsPendingList } from '@/shared/api/generated/clients/patientConsentsPendingList';
import { patientLegalDocumentsRetrieve } from '@/shared/api/generated/clients/patientLegalDocumentsRetrieve';
import type { PendingDocument } from '@/shared/api/generated/types/PendingDocument';
import type { SavedChoice } from '@/shared/api/generated/types/SavedChoice';
import { USE_MOCK, USE_MOCK_EHR } from '@/shared/config/env';
import { finishMockStep } from '@/shared/mock/accountMocks';
import { delay } from '@/shared/utils/delay';
import { deviceInfo } from '@/shared/utils/deviceInfo';

import { MOCK_CONSENT_DOCS, MOCK_MESSAGING_TERMS } from '../mock/onboardingMocks';
import {
  ConsentOutdatedError,
  type ContactChoices,
  type LegalDoc,
  type LegalDocKind,
  type RatedSymptom,
} from '../types';

/*
 * First-time setup (patient-consents in the API schema). The consents and the contact choices
 * follow USE_MOCK_EHR, like connecting records: sample data while the backend's setup isn't ready,
 * even with a real sign-in (the backend tracks each step, so off, they must reach the real server).
 * "Is this you?" is in shared/services/patientService; connecting records is in ehrService.
 */

/**
 * The legal documents still to accept (ONB consent screen), one per checkbox, in screen order.
 * During setup: all of them. Later: only the ones with a new version.
 */
export async function getPendingConsents(): Promise<LegalDoc[]> {
  if (USE_MOCK_EHR) {
    await delay(300);
    return MOCK_CONSENT_DOCS;
  }
  return (await patientConsentsPendingList()).map(toLegalDoc);
}

/** One document's current version (e.g. the messaging terms). */
export async function getLegalDoc(kind: LegalDocKind): Promise<LegalDoc> {
  if (USE_MOCK_EHR) {
    await delay(200);
    return MOCK_CONSENT_DOCS.find((d) => d.kind === kind) ?? MOCK_MESSAGING_TERMS;
  }
  return toLegalDoc(await patientLegalDocumentsRetrieve({ path: { kind } }));
}

/**
 * "Agree and continue": sends back exactly the versions shown (id and fingerprint), with the phone
 * as supporting proof. Throws ConsentOutdatedError when a newer version was published meanwhile.
 */
export async function acceptConsents(docs: LegalDoc[]) {
  if (USE_MOCK_EHR) {
    await delay(600);
    finishMockStep('consent');
    return;
  }
  try {
    await patientConsentsCreate({
      body: {
        documents: docs.map((d) => ({ id: d.id, body_hash: d.bodyHash })),
        device: deviceInfo(),
      },
    });
  } catch (e) {
    if (apiError(e)?.code === 'consent_outdated') throw new ConsentOutdatedError();
    throw e;
  }
}

// The mock patient's answer, kept for this app run.
let mockChoices: ContactChoices | null = null;

/** The saved "Updates about your care" answer; null before the first one. */
export async function getContactChoices(): Promise<ContactChoices | null> {
  if (USE_MOCK_EHR) {
    await delay(200);
    return mockChoices;
  }
  const saved: SavedChoice | null = await patientCommunicationConsentRetrieve();
  return saved ? { text: saved.texts, call: saved.calls, email: saved.emails } : null;
}

/**
 * Saves how Inlay may contact the patient. Texts need the messaging terms the patient was shown,
 * so their current version goes with a yes to texts.
 */
export async function saveContactChoices(choices: ContactChoices) {
  if (USE_MOCK_EHR) {
    await delay(600);
    mockChoices = choices;
    finishMockStep('care_updates');
    return;
  }
  const terms = choices.text ? await getLegalDoc('messaging_terms') : undefined;
  await patientCommunicationConsentCreate({
    body: {
      texts: choices.text,
      calls: choices.call,
      emails: choices.email,
      ...(terms ? { messaging_terms: { id: terms.id, body_hash: terms.bodyHash } } : {}),
      device: deviceInfo(),
    },
  });
}

/** Saves the symptoms that bother the patient most, each rated 1 to 10 (ONB-12). */
export async function saveWhatMattersMost(symptoms: RatedSymptom[]) {
  if (USE_MOCK) {
    await delay(600);
    return;
  }
  // TODO: provisional path; not in the API schema yet.
  await apiClient.post('/api/onboarding/what-matters', { symptoms });
}

function toLegalDoc(doc: PendingDocument): LegalDoc {
  return {
    id: doc.id,
    kind: doc.kind,
    title: doc.title,
    body: doc.body,
    checkboxText: doc.checkbox_text,
    bodyHash: doc.body_hash,
    updated: doc.updated,
  };
}
