import type { Hospital, LegalDoc, RecordSource, RecordSummary } from '../types';

const PLACEHOLDER = 'Placeholder text. The real build needs counsel-approved wording.';

/** The setup consent screen: one document per checkbox, in screen order, as the backend sends them. */
export const MOCK_CONSENT_DOCS: LegalDoc[] = [
  {
    id: 'mock-ehr-authorization',
    kind: 'ehr_authorization',
    title: 'Health Records Authorization',
    body: PLACEHOLDER,
    checkboxText: 'I authorize Inlay Health to collect my health records.',
    bodyHash: 'mock-hash-1',
    updated: false,
  },
  {
    id: 'mock-privacy-policy',
    kind: 'privacy_policy',
    title: 'Privacy Policy',
    body: PLACEHOLDER,
    checkboxText: 'I agree to Inlay’s privacy policy.',
    bodyHash: 'mock-hash-2',
    updated: false,
  },
  {
    id: 'mock-terms-of-service',
    kind: 'terms_of_service',
    title: 'Terms of Service',
    body: PLACEHOLDER,
    checkboxText: 'I agree to Inlay’s terms of service.',
    bodyHash: 'mock-hash-3',
    updated: false,
  },
  {
    id: 'mock-lab-request-terms',
    kind: 'lab_request_terms',
    title: 'Lab Request Terms',
    body: PLACEHOLDER,
    checkboxText: 'I agree to Inlay’s lab request terms.',
    bodyHash: 'mock-hash-4',
    updated: false,
  },
];

export const MOCK_MESSAGING_TERMS: LegalDoc = {
  id: 'mock-messaging-terms',
  kind: 'messaging_terms',
  title: 'Messaging Terms',
  body: PLACEHOLDER,
  checkboxText: 'Inlay can text me about my care.',
  bodyHash: 'mock-hash-5',
  updated: false,
};

// The backend offers Epic only today; Oracle Health stays in the sample, as in the design.
export const MOCK_SOURCES: Omit<RecordSource, 'connected'>[] = [
  { id: 'mock-epic', name: 'Epic MyChart', description: 'Hospitals and clinics on Epic' },
  { id: 'mock-oracle', name: 'Oracle Health', description: 'Hospitals and clinics on Cerner' },
];

export const MOCK_HOSPITALS: Hospital[] = [
  { id: 'h1', name: 'Scripps Memorial Hospital', place: 'La Jolla, CA', alreadyConnected: false },
  { id: 'h2', name: 'Harborview Longevity Clinic', place: 'Del Mar, CA', alreadyConnected: false },
  { id: 'h3', name: 'Sharp Memorial Hospital', place: 'San Diego, CA', alreadyConnected: false },
  { id: 'h4', name: 'UC San Diego Health', place: 'San Diego, CA', alreadyConnected: false },
  { id: 'h5', name: 'Palomar Medical Center', place: 'Escondido, CA', alreadyConnected: false },
  { id: 'h6', name: 'Tri-City Medical Center', place: 'Oceanside, CA', alreadyConnected: false },
];

// Sample record for Olivia Bennett: 168 records from 3 providers.
export const MOCK_RECORD_SUMMARY: RecordSummary = {
  providers: ['Harborview Longevity Clinic', 'Scripps Memorial Hospital', 'Quest Diagnostics'],
  kinds: [
    { key: 'Encounter', label: 'Visits', count: 14 },
    { key: 'Condition', label: 'Conditions', count: 5 },
    { key: 'MedicationStatement', label: 'Medications', count: 6 },
    { key: 'AllergyIntolerance', label: 'Allergies', count: 2 },
    { key: 'Observation.lab', label: 'Lab results', count: 86 },
    { key: 'Observation.vital', label: 'Vitals', count: 32 },
    { key: 'Procedure', label: 'Procedures', count: 3 },
    { key: 'Immunization', label: 'Immunizations', count: 9 },
    { key: 'DocumentReference', label: 'Documents', count: 11 },
  ],
};
