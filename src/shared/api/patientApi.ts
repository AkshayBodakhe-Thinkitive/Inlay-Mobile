import { apiClient } from './client';
import { getFreshAccessToken } from './tokenRefresh';

/*
 * Calls to patient endpoints the generated client doesn't cover yet (/api/v1/patient/…). The
 * generated client adds the bearer token itself; these calls go straight through apiClient, so the
 * token is added here (the Tenant-Name header is added by apiClient for every patient path).
 * Swap a service over to the generated client once `yarn generate:api` has its endpoint and the
 * schema's types are right (the record and medicines lists aren't: they're paged, the schema says
 * a plain array).
 */

const BASE = '/api/v1/patient/';

type Params = Record<string, string | number | undefined>;

async function headers() {
  const token = await getFreshAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/** GET /api/v1/patient/<path>. */
export async function patientGet<T>(path: string, params?: Params): Promise<T> {
  const { data } = await apiClient.get<T>(`${BASE}${path}`, { params, headers: await headers() });
  return data;
}

/** POST /api/v1/patient/<path>. */
export async function patientPost<T>(path: string, body: unknown): Promise<T> {
  const { data } = await apiClient.post<T>(`${BASE}${path}`, body, { headers: await headers() });
  return data;
}

/** One page of a paged patient list. Some lists add their own fields (tab counts). */
export type Page<T> = { count: number; next: string | null; previous: string | null; results: T[] };

/** The largest page the backend sends. */
const PAGE_SIZE = 100;
/** Stops a runaway list: 10 pages of 100. */
const MAX_PAGES = 10;

/** Every item of a paged patient list, page by page (`?page=` / `?page_size=`). */
export async function patientGetAll<T>(path: string, params?: Params): Promise<T[]> {
  const all: T[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const data = await patientGet<Page<T>>(path, { ...params, page, page_size: PAGE_SIZE });
    all.push(...data.results);
    if (!data.next) break;
  }
  return all;
}
