/*
 * The signed-in patient, as the app uses it. Several features show it (setup, Home, Profile,
 * medicines), so it lives here. The patient service maps the backend's shapes to these.
 */

/** Who the patient is: the details their clinic holds (GET /api/v1/patient/me/). */
export type PatientDetails = {
  firstName: string;
  lastName: string;
  /** First, middle and last name. */
  fullName: string;
  /** Empty when the clinic has none. */
  preferredName: string;
  /** "Female", "Male" or "Unknown". */
  sex: string;
  /** YYYY-MM-DD. */
  dateOfBirth: string;
  age: number;
  /** As the clinic holds it, usually E.164 ("+16195550143"). Empty when there is none. */
  mobilePhone: string;
  email: string;
  /** The street lines, then "City, ST 12345". */
  addressLines: string[];
  /** The practice that shares the record with the patient. */
  practiceName: string;
  /** When the patient confirmed "Is this you?" (ISO), or null before that. */
  confirmedAt: string | null;
};

/** The patient's doctor and practice (GET /api/v1/patient/care-team/). */
export type CareTeam = {
  /** e.g. "Maya Patel, MD", "Physician". */
  physician: { name: string; role: string };
  practiceName: string;
  /** The location the patient is seen at. `phone` is E.164. */
  location: { name: string; phone: string };
};
