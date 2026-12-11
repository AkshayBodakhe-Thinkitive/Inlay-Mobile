/** "What Matters Most" asks for up to this many symptoms. */
export const SYMPTOM_COUNT = 3;
/** Each symptom is rated 1 to this. */
export const MAX_RATING = 10;
/** The contract's limit on one symptom's name (ONB-12). */
const MAX_NAME = 80;

export type SymptomKind = 'Emotional' | 'Physical';

const EMOTIONAL =
  /irritab|sad|anxi|mood|stress|depress|anger|angry|worr|overwhelm|lonel|panic|cry|emotion|low spirit/i;

/** A rough guess, only for the tag on the read-back card. */
export const kindOf = (symptom: string): SymptomKind =>
  EMOTIONAL.test(symptom) ? 'Emotional' : 'Physical';

/**
 * The patient's words as up to three symptoms: split on new lines, commas, semicolons and
 * "and", with any "1." or "2)" numbering dropped.
 */
export function symptomsFrom(text: string): string[] {
  return text
    .split(/[\n,;]+|\s+and\s+/i)
    .map((s) => s.replace(/^\s*\d+\s*[.)\-:]\s*/, '').trim().slice(0, MAX_NAME))
    .filter(Boolean)
    .slice(0, SYMPTOM_COUNT);
}

/** A typed rating, 1 to 10, or undefined when the text isn't one. */
export function ratingFrom(text: string): number | undefined {
  const t = text.trim();
  return /^([1-9]|10)$/.test(t) ? Number(t) : undefined;
}

export const ratingQuestion = (symptom: string) => `How would you rate your ${symptom.toLowerCase()}?`;
