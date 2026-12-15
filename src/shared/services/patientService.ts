import { patientCareTeamRetrieve } from '@/shared/api/generated/clients/patientCareTeamRetrieve';
import { patientMeConfirmationCreate } from '@/shared/api/generated/clients/patientMeConfirmationCreate';
import { patientMeRetrieve } from '@/shared/api/generated/clients/patientMeRetrieve';
import type { Address } from '@/shared/api/generated/types/Address';
import type { MyDetails } from '@/shared/api/generated/types/MyDetails';
import { USE_MOCK_AUTH } from '@/shared/config/env';
import { finishMockStep } from '@/shared/mock/accountMocks';
import { MOCK_CARE_TEAM, MOCK_PATIENT_DETAILS } from '@/shared/mock/patientMocks';
import type { CareTeam, PatientDetails } from '@/shared/types/patient';
import { delay } from '@/shared/utils/delay';

/*
 * The signed-in patient's own details. These follow USE_MOCK_AUTH, not USE_MOCK: they need the
 * real sign-in's token, and a real sign-in should show the real patient.
 * The API client adds the practice (Tenant-Name header) to these calls.
 */

// The mock patient confirms "Is this you?" once per app run, as the server would remember.
let mockConfirmedAt: string | null = null;

/** Who the patient is (INLAY-372): the details their clinic holds. */
export async function getPatientDetails(): Promise<PatientDetails> {
  if (USE_MOCK_AUTH) {
    await delay(300);
    return { ...MOCK_PATIENT_DETAILS, confirmedAt: mockConfirmedAt };
  }
  return toPatientDetails(await patientMeRetrieve());
}

/** "Is this you?" → Continue: the patient confirms the details are theirs. */
export async function confirmPatientDetails(): Promise<void> {
  if (USE_MOCK_AUTH) {
    await delay(600);
    mockConfirmedAt = new Date().toISOString();
    finishMockStep('confirm_details');
    return;
  }
  await patientMeConfirmationCreate();
}

/** The patient's doctor and practice (INLAY-484). */
export async function getCareTeam(): Promise<CareTeam> {
  if (USE_MOCK_AUTH) {
    await delay(300);
    return MOCK_CARE_TEAM;
  }
  const team = await patientCareTeamRetrieve();
  return {
    physician: { name: team.physician.name, role: team.physician.role },
    practiceName: team.practice.name,
    location: { name: team.location.name, phone: team.location.phone },
  };
}

const SEX = { female: 'Female', male: 'Male', unknown: 'Unknown' } as const;

function toPatientDetails(me: MyDetails): PatientDetails {
  const names = [me.first_name, me.middle_name, me.last_name];
  return {
    firstName: me.first_name,
    lastName: me.last_name,
    fullName: names.map((n) => n?.trim()).filter(Boolean).join(' '),
    preferredName: me.preferred_name?.trim() ?? '',
    sex: SEX[me.sex_at_birth] ?? 'Unknown',
    dateOfBirth: me.date_of_birth,
    age: me.age,
    mobilePhone: me.mobile_phone ?? '',
    email: me.email,
    addressLines: addressLines(me.address),
    practiceName: me.practice.name,
    confirmedAt: me.details_confirmed_at ?? null,
  };
}

/** "2140 Coast Boulevard", "Apt 3", "Del Mar, CA 92014", leaving out any part that's blank. */
function addressLines(a: Address | undefined): string[] {
  if (!a) return [];
  const place = [a.city, [a.state, a.zip_code].filter(Boolean).join(' ')]
    .map((p) => p?.trim())
    .filter(Boolean)
    .join(', ');
  return [a.line1, a.line2, place].map((l) => l?.trim()).filter((l): l is string => !!l);
}
