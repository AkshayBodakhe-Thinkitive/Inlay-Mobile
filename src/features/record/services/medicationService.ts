import { patientGet, patientGetAll, patientPost } from '@/shared/api/patientApi';
import { USE_MOCK_RECORD } from '@/shared/config/env';
import { delay } from '@/shared/utils/delay';

import { MOCK_MEDICINES } from '../mock/recordMocks';
import type { Medicine, MedicineAnswer, SavedAnswer } from '../types';
import { toMedicine, type ApiMedication } from './recordApi';

/*
 * Each function checks USE_MOCK_RECORD first, then calls the backend's patient medicines
 * (MED-01 to MED-03, /api/v1/patient/medications/). The server merges every health system's
 * list into one entry per medicine and says when they disagree and when to ask the patient.
 */

// In mock mode the patient's answers are kept in memory for the session.
const answers: Record<string, SavedAnswer> = {};

const withAnswer = (m: Medicine): Medicine => ({ ...m, answer: answers[m.id] ?? m.answer });

/** MED-01: every medicine and supplement, with what the patient has already said about each. */
export async function getMedications(): Promise<Medicine[]> {
  if (USE_MOCK_RECORD) {
    await delay(250);
    return MOCK_MEDICINES.map(withAnswer);
  }
  const items = await patientGetAll<ApiMedication>('medications/');
  return items.map(toMedicine);
}

/** MED-02: one medicine. Resolves to undefined when the id is unknown. */
export async function getMedication(id: string): Promise<Medicine | undefined> {
  if (USE_MOCK_RECORD) {
    await delay(150);
    const found = MOCK_MEDICINES.find((m) => m.id === id);
    return found ? withAnswer(found) : undefined;
  }
  return toMedicine(await patientGet<ApiMedication>(`medications/${encodeURIComponent(id)}/`));
}

/** MED-03: what the patient actually takes. The doctor sees it. */
export async function answerMedication(id: string, answer: MedicineAnswer): Promise<SavedAnswer> {
  if (USE_MOCK_RECORD) {
    await delay(300);
    const saved: SavedAnswer = { ...answer, answeredAt: new Date().toISOString() };
    answers[id] = saved;
    return saved;
  }
  const data = await patientPost<{ answered_at: string }>(`medications/${encodeURIComponent(id)}/answer/`, answerBody(answer));
  return { ...answer, answeredAt: data.answered_at };
}

/**
 * The answer as the backend takes it: only the fields that answer allows (a field it says to leave
 * blank is refused with a 400). `note` is always allowed.
 */
function answerBody(a: MedicineAnswer) {
  switch (a.answer) {
    case 'differently':
      return { answer: a.answer, detail: a.detail };
    case 'stopped':
      // "Stopped" needs a reason; the app's "another reason" is the backend's `other`.
      return { answer: a.answer, stopped_reason: a.stoppedReason ?? 'other', ...(a.note ? { note: a.note } : {}) };
    default:
      return { answer: a.answer };
  }
}
