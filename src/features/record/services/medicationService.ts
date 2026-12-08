import { apiClient } from '@/shared/api/client';
import { USE_MOCK } from '@/shared/config/env';
import { delay } from '@/shared/utils/delay';

import { MOCK_MEDICINES } from '../mock/recordMocks';
import type { Medicine, MedicineAnswer, SavedAnswer } from '../types';

/*
 * Each function checks USE_MOCK first. The paths follow the Milestone 1 API reference
 * (docs/BE_docs/milestone-1-api-reference.md): MED-01 to MED-03.
 */

// In mock mode the patient's answers are kept in memory for the session.
const answers: Record<string, SavedAnswer> = {};

const withAnswer = (m: Medicine): Medicine => ({ ...m, answer: answers[m.id] ?? m.answer });

/** MED-01: every medicine and supplement, with what the patient has already said about each. */
export async function getMedications(): Promise<Medicine[]> {
  if (USE_MOCK) {
    await delay(250);
    return MOCK_MEDICINES.map(withAnswer);
  }
  const { data } = await apiClient.get<{ items: Medicine[] }>('/api/medications');
  return data.items;
}

/** MED-02: one medicine. Resolves to undefined when the id is unknown. */
export async function getMedication(id: string): Promise<Medicine | undefined> {
  if (USE_MOCK) {
    await delay(150);
    const found = MOCK_MEDICINES.find((m) => m.id === id);
    return found ? withAnswer(found) : undefined;
  }
  const { data } = await apiClient.get<Medicine>(`/api/medications/${id}`);
  return data;
}

/** MED-03: what the patient actually takes. The doctor sees it. */
export async function answerMedication(id: string, answer: MedicineAnswer): Promise<SavedAnswer> {
  if (USE_MOCK) {
    await delay(300);
    const saved: SavedAnswer = { ...answer, answeredAt: new Date().toISOString() };
    answers[id] = saved;
    return saved;
  }
  const { data } = await apiClient.post<{ answeredAt: string }>(`/api/medications/${id}/answer`, answer);
  return { ...answer, answeredAt: data.answeredAt };
}
