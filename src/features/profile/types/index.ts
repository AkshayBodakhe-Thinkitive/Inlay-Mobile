/* The shapes of the Account and Consent APIs (docs/BE_docs/milestone-1-api-reference.md). */

export type MembershipStatus = 'free' | 'active' | 'paused' | 'cancelled';

/** ME-01: the signed-in patient. */
export type Me = {
  id: string;
  firstName: string;
  lastName: string;
  preferredName: string;
  email: string;
  /** Initials show when there is none. */
  photoUrl: string | null;
  membership: { status: MembershipStatus };
  sharing: { enabled: boolean };
};

/** ME-02: the patient's physician and practice. */
export type CareTeam = {
  physician: { name: string; photoUrl: string | null };
  /** `phone` is E.164: "+16195550100". */
  practice: { name: string; phone: string; address: string };
};

/** One record system the patient's record is read from. */
export type RecordConnection = {
  id: string;
  name: string;
  system: string;
  status: 'connected' | 'syncing' | 'error';
  syncedAt: string | null;
};

/** One device the record is read from (a member's watch, ring or scale). */
export type DeviceConnection = {
  id: string;
  name: string;
  status: 'connected' | 'syncing' | 'error';
  syncedAt: string | null;
};

/** ME-03: everything the record is connected to. */
export type Connections = { records: RecordConnection[]; devices: DeviceConnection[] };

/** CON-01: whether Inlay is collecting the patient's records. */
export type Sharing = {
  enabled: boolean;
  signedAt: string | null;
  signedAs: string | null;
  withdrawnAt: string | null;
  sharedWith: { name: string }[];
};

/** ME-04: the export just started; a copy is emailed to `emailTo` (masked). */
export type RecordExport = { requestId: string; status: 'queued'; emailTo: string };
