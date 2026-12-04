import { apiClient } from '@/shared/api/client';
import { USE_MOCK } from '@/shared/config/env';
import { delay } from '@/shared/utils/delay';

import { MOCK_HOME } from '../mock/homeMocks';
import type { HomeData } from '../types';

/*
 * Checks USE_MOCK first. The endpoint path is provisional: confirm it against the API schema
 * before turning mock mode off.
 */

/** Everything Home shows: the patient's record at a glance. */
export async function getHome(): Promise<HomeData> {
  if (USE_MOCK) {
    await delay(300);
    return MOCK_HOME;
  }
  const { data } = await apiClient.get<HomeData>('/api/home');
  return data;
}
