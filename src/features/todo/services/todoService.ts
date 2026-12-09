import { apiClient } from '@/shared/api/client';
import { USE_MOCK } from '@/shared/config/env';
import { delay } from '@/shared/utils/delay';

import { MOCK_TODO } from '../mock/todoMocks';
import type { ToDoData } from '../types';

/*
 * Checks USE_MOCK first. The endpoint path is provisional (Milestone 2, not in the Milestone 1
 * contract): confirm it against the API schema before turning mock mode off.
 */

/** Everything open for the patient, plus what was done recently. */
export async function getToDo(): Promise<ToDoData> {
  if (USE_MOCK) {
    await delay(300);
    return MOCK_TODO;
  }
  const { data } = await apiClient.get<ToDoData>('/api/todo');
  return data;
}
