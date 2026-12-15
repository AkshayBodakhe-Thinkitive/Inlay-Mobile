/** A legal document's kind, as the backend names it. */
export type LegalDocKind =
  | 'ehr_authorization'
  | 'privacy_policy'
  | 'terms_of_service'
  | 'lab_request_terms'
  | 'messaging_terms';

/** A legal document's current version: what the patient reads and, by agreeing, accepts. */
export type LegalDoc = {
  id: string;
  kind: string;
  title: string;
  body: string;
  /** The words next to its checkbox. */
  checkboxText: string;
  /** Fingerprint of the exact version shown; sent back with the agreement. */
  bodyHash: string;
  /** An older version was accepted before ("We updated our privacy policy"). */
  updated: boolean;
};

/** A record system the practice can read from (Epic MyChart today). */
export type RecordSource = {
  id: string;
  name: string;
  description: string;
  /** A hospital on this system is connected. */
  connected: boolean;
  /** ISO time of its last record pull, once there was one. */
  syncedAt?: string;
};

/** A hospital or clinic on a record system, from the search. */
export type Hospital = {
  id: string;
  name: string;
  /** "La Jolla, CA". */
  place: string;
  logoUrl?: string;
  /** The patient already connected this hospital's health system. */
  alreadyConnected: boolean;
};

export type HospitalSearch = {
  hospitals: Hospital[];
  /** More hospitals match: the patient should type more. */
  hasMore: boolean;
};

export type ConnectionStatus = 'pending' | 'connected' | 'error' | 'needs_reconnect';

/** The link between the patient's Inlay account and one hospital's patient portal. */
export type EhrConnection = {
  id: string;
  systemId: string;
  hospitalName: string;
  status: ConnectionStatus;
  /** Why the last login failed (login_cancelled, link_expired, …); null otherwise. */
  errorCode: string | null;
  /** ISO time of the last record pull, or of connecting. */
  syncedAt: string | null;
};

/** A connection and the hospital login page to open for it. */
export type LoginLink = {
  connection: EhrConnection;
  /** Open in the system browser. Null when there is nothing to open (already connected, mock). */
  loginUrl: string | null;
};

/** How Inlay may contact the patient about their care. All three are optional. */
export type ContactChoices = { text: boolean; call: boolean; email: boolean };

/** One kind of record pulled from the patient's providers, with how many came back. */
export type RecordKind = { key: string; label: string; count: number };

export type RecordSummary = {
  /** Names of the providers the record was read from. */
  providers: string[];
  kinds: RecordKind[];
};

/** The first record pull: running, done ("Your record is ready"), or failed for now. */
export type RecordSync = RecordSummary & {
  status: 'running' | 'done' | 'failed' | 'not_connected';
  total: number;
};

/** One symptom from "What Matters Most", rated 1 to 10. */
export type RatedSymptom = { name: string; rating: number };

/** The legal documents changed while the screen was open: show the new ones and agree again. */
export class ConsentOutdatedError extends Error {
  constructor() {
    super('consent_outdated');
    this.name = 'ConsentOutdatedError';
  }
}

/** Connecting a hospital was refused; the message is fit to show as it is. */
export class ConnectError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConnectError';
  }
}
