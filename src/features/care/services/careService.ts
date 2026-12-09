import { apiClient } from '@/shared/api/client';
import { USE_MOCK } from '@/shared/config/env';
import { delay } from '@/shared/utils/delay';

import { MOCK_CARE_CATALOG } from '../mock/careMocks';
import type { CareCatalog } from '../types';

/*
 * Checks USE_MOCK first. The endpoint path is provisional (Milestone 3, not in the Milestone 1
 * contract): confirm it against the API schema before turning mock mode off.
 */

/** The catalog's categories, each with its lowest price. */
export async function getCareCatalog(): Promise<CareCatalog> {
  if (USE_MOCK) {
    await delay(300);
    return MOCK_CARE_CATALOG;
  }
  const { data } = await apiClient.get<CareCatalog>('/api/catalog/categories');
  return data;
}
