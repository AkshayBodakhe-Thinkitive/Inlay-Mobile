import type { CareTeam, Connections, Me, Sharing } from '../types';

/* Olivia Bennett, the app spec's sample patient (as on Home), drawn from the prototype's
   Profile and Access (Inlay-Project/docs/screen-guide/screens/profile.png, access.png). */

export const MOCK_ME: Me = {
  id: 'pat_01HV8Y',
  firstName: 'Olivia',
  lastName: 'Bennett',
  preferredName: 'Liv',
  email: 'olivia.bennett@example.com',
  photoUrl: null,
  membership: { status: 'free' },
  sharing: { enabled: true },
};

export const MOCK_CARE_TEAM: CareTeam = {
  physician: { name: 'Dr. Maya Patel', photoUrl: null },
  practice: {
    name: 'Harborview Longevity Clinic',
    phone: '+18585550100',
    address: '2140 Coast Boulevard, Del Mar, CA 92014',
  },
};

export const MOCK_CONNECTIONS: Connections = {
  records: [
    {
      id: 'clinic',
      name: 'Harborview Longevity Clinic',
      system: 'athenahealth',
      status: 'connected',
      syncedAt: '2026-11-23T10:20:00Z',
    },
    {
      id: 'scripps',
      name: 'Scripps Memorial Hospital',
      system: 'Epic MyChart',
      status: 'connected',
      syncedAt: '2026-11-23T10:24:00Z',
    },
  ],
  devices: [],
};

/** Kept in memory: withdrawing turns it off for the rest of the session, as the server would. */
export const mockSharing: Sharing = {
  enabled: true,
  signedAt: '2026-11-23T10:20:00Z',
  signedAs: 'Olivia Bennett',
  withdrawnAt: null,
  sharedWith: [{ name: 'Harborview Longevity Clinic' }],
};
