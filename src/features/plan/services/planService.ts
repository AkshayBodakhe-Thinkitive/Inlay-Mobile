import { apiClient } from '@/shared/api/client';
import { USE_MOCK } from '@/shared/config/env';
import { delay } from '@/shared/utils/delay';

import { MOCK_PLAN_OFFER } from '../mock/planMocks';
import type { PlanOffer } from '../types';

/*
 * Checks USE_MOCK first. The endpoint path is provisional (not in the Milestone 1 contract):
 * confirm it against the API schema before turning mock mode off.
 */

/** The free Plan tab's state: how far the questionnaires are answered, and any past plans. */
export async function getPlanOffer(): Promise<PlanOffer> {
  if (USE_MOCK) {
    await delay(300);
    return MOCK_PLAN_OFFER;
  }
  const { data } = await apiClient.get<PlanOffer>('/api/plan/offer');
  return data;
}
