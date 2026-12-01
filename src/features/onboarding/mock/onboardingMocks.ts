import type {
  LegalDoc,
  LegalDocKey,
  PatientProfile,
  RecordSource,
  RecordSummary,
} from '../types';

// Sample patient from the app spec. Used until the clinic-records API exists.
export const MOCK_PROFILE: PatientProfile = {
  fullName: 'Olivia Bennett',
  preferredName: 'Liv',
  sex: 'Female',
  dateOfBirth: '03/14/1981',
  phone: '(619) 555-0143',
  email: 'olivia.bennett@example.com',
  addressLines: ['2140 Coast Boulevard, Apt 3', 'Del Mar, CA 92014'],
  clinicName: 'Harborview Longevity Clinic',
};

export const MOCK_RECORD_TYPES = [
  'Visits',
  'Labs',
  'Medicines',
  'Allergies',
  'Conditions',
  'Immunizations',
  'Procedures',
  'Imaging',
  'Vital signs',
];

const PLACEHOLDER = 'Placeholder text. The real build needs counsel-approved wording.';

export const MOCK_LEGAL_DOCS: Record<LegalDocKey, LegalDoc> = {
  authorization: { key: 'authorization', title: 'Authorization', body: PLACEHOLDER },
  privacy: { key: 'privacy', title: 'Privacy policy', body: PLACEHOLDER },
  terms: { key: 'terms', title: 'Terms of service', body: PLACEHOLDER },
  labRequest: { key: 'labRequest', title: 'Lab request terms', body: PLACEHOLDER },
  messaging: { key: 'messaging', title: 'Messaging terms', body: PLACEHOLDER },
};

export const MOCK_SOURCES: RecordSource[] = [
  { id: 'epic', name: 'Epic MyChart', description: 'Hospitals and clinics on Epic' },
  { id: 'oracle', name: 'Oracle Health', description: 'Hospitals and clinics on Cerner' },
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
