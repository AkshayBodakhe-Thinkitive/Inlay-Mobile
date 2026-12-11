import type { CareTeam, PatientDetails } from '../types/patient';

// Sample patient for mock mode: Olivia Bennett, the app spec's patient.

export const MOCK_PATIENT_DETAILS: PatientDetails = {
  firstName: 'Olivia',
  lastName: 'Bennett',
  fullName: 'Olivia Bennett',
  preferredName: 'Liv',
  sex: 'Female',
  dateOfBirth: '1981-03-14',
  age: 45,
  mobilePhone: '+16195550143',
  email: 'olivia.bennett@example.com',
  addressLines: ['2140 Coast Boulevard, Apt 3', 'Del Mar, CA 92014'],
  practiceName: 'Harborview Longevity Clinic',
  confirmedAt: null,
};

export const MOCK_CARE_TEAM: CareTeam = {
  physician: { name: 'Maya Patel, MD', role: 'Physician' },
  practiceName: 'Harborview Longevity Clinic',
  location: { name: 'Harborview Del Mar', phone: '+16195550100' },
};
