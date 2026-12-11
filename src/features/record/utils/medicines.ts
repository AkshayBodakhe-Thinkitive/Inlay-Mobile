import type { Medicine, MedicineOrigin, SavedAnswer } from '../types';

// TODO: the hospital's name comes with the record API; it's the mock's for now.
/** Whose list a line comes from, as a card names it: "Dr. Patel’s list". */
export const listName = (origin: MedicineOrigin, doctor: string) =>
  origin === 'doctor' ? `${doctor}’s list` : origin === 'hospital' ? 'Scripps Memorial' : 'Told by you';

/** Who a line comes from, at the end of a row: "10 mg when needed, Dr. Patel". */
const fromName = (origin: MedicineOrigin, doctor: string) =>
  origin === 'doctor' ? doctor : origin === 'hospital' ? 'Scripps Memorial' : 'told by you';

/** The doctor's list is the true one: anything only elsewhere, or with a different dose, is a difference the doctor settles. */
export function differs(m: Medicine): boolean {
  if (m.ended) return false;
  const doctor = m.lists.find((l) => l.origin === 'doctor');
  const others = m.lists.filter((l) => l.origin !== 'doctor');
  if (!doctor) return !others.some((l) => l.origin === 'you');
  return others.some((l) => l.dose !== doctor.dose);
}

/** A medicine's main line: the doctor's list if it has one. */
export const mainList = (m: Medicine) => m.lists.find((l) => l.origin === 'doctor') ?? m.lists[0];

/** "20 mg once a day, Dr. Patel". */
export const lineOf = (m: Medicine, doctor: string) => {
  const line = mainList(m);
  return `${line.dose}, ${fromName(line.origin, doctor)}`;
};

/** The patient's answer in their own words, for "You said". */
export function saidOf(a: SavedAnswer): string {
  switch (a.answer) {
    case 'as_listed':
      return 'I take it as listed';
    case 'differently':
      return a.detail ? `I take it differently: ${a.detail}` : 'I take it differently';
    case 'never_started':
      return 'I never started it';
    case 'stopped':
      return a.stoppedReason === 'side_effect'
        ? 'I stopped it because of a side effect'
        : a.stoppedReason === 'doctor_told_me'
          ? 'I stopped it because a doctor told me to'
          : a.stoppedReason === 'ran_out'
            ? 'I stopped it because I ran out'
            : a.note
              ? `I stopped it for another reason: ${a.note}`
              : 'I stopped it';
  }
}
