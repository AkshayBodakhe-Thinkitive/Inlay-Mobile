import { apiClient } from '@/shared/api/client';
import { patientGet, patientGetAll } from '@/shared/api/patientApi';
import { USE_MOCK, USE_MOCK_RECORD } from '@/shared/config/env';
import { delay } from '@/shared/utils/delay';

import {
  MOCK_BIOMARKERS,
  MOCK_BODY_SYSTEMS,
  MOCK_CATEGORIES,
  MOCK_RECORD_ITEMS,
  MOCK_REPORTS,
} from '../mock/recordMocks';
import { buildMockTimeline } from '../mock/timelineMocks';
import type { BodySystem, Biomarker, ItemDetailKind, RecordItem, RecordKind, Report, TimelineEntry } from '../types';
import type { PatientBiomarkerDetail } from '@/shared/api/generated/types/PatientBiomarkerDetail';
import type { PatientBiomarkerList } from '@/shared/api/generated/types/PatientBiomarkerList';

import {
  byConcern,
  toBiomarker,
  toCategories,
  toItem,
  toItemRow,
  toTimelineEntry,
  type ApiCategory,
  type ApiItem,
  type ApiItemRow,
  type ApiTimelineEntry,
} from './recordApi';

/*
 * The sections, their items, an item's details and the timeline check USE_MOCK_RECORD and call
 * the backend's patient record (REC-02, REC-03, REC-05 to REC-08). Imaging report pages (REC-04)
 * still check USE_MOCK: the backend has no report files yet.
 */

export type RecordCategory = { key: 'biomarkers' | 'medicines' | RecordKind; label: string };

/** REC-05: the sections of the record the patient can move between. */
export async function getRecordCategories(): Promise<RecordCategory[]> {
  if (USE_MOCK_RECORD) return MOCK_CATEGORIES;
  const data = await patientGet<{ categories: ApiCategory[] }>('record/categories/');
  return toCategories(data.categories);
}

/** REC-02: every biomarker (out of range first, then borderline) and the body-system chips. */
export async function getBiomarkers(): Promise<{ groups: BodySystem[]; items: Biomarker[] }> {
  if (USE_MOCK_RECORD) {
    await delay(250);
    return { groups: MOCK_BODY_SYSTEMS, items: MOCK_BIOMARKERS };
  }
  const data = await patientGet<PatientBiomarkerList>('biomarkers/');
  const items = data.biomarkers
    .map(toBiomarker)
    .filter((b): b is Biomarker => !!b)
    .sort(byConcern);
  // The backend's categories in its order; the screen shows only those with a result.
  const groups = data.categories.map((c) => ({ key: c.value, label: c.label }));
  return { groups, items };
}

/** REC-03: one biomarker with every result. Resolves to undefined when the id is unknown. */
export async function getBiomarker(id: string): Promise<Biomarker | undefined> {
  if (USE_MOCK_RECORD) {
    await delay(200);
    return MOCK_BIOMARKERS.find((b) => b.id === id);
  }
  return toBiomarker(await patientGet<PatientBiomarkerDetail>(`biomarkers/${encodeURIComponent(id)}/`));
}

/** REC-04: one imaging report. */
export async function getReport(id: string): Promise<Report | undefined> {
  if (USE_MOCK) {
    await delay(200);
    return MOCK_REPORTS.find((r) => r.id === id);
  }
  const { data } = await apiClient.get<Report>(`/api/record/reports/${id}`);
  return data;
}

/** REC-06: the items in one section of the record. */
export async function getRecordItems(kind: RecordKind): Promise<RecordItem[]> {
  if (USE_MOCK_RECORD) {
    await delay(200);
    return MOCK_RECORD_ITEMS.filter((i) => i.kind === kind);
  }
  // The backend has no immunizations or procedures yet.
  if (kind === 'immunizations' || kind === 'procedures') return [];
  const rows = await patientGetAll<ApiItemRow>('record/items/', { kind });
  return rows.map(toItemRow);
}

/**
 * REC-07: one record item with its facts and source (and a lab report's results). The backend
 * finds it by its own kind and id; `kind` is missing only for mock data.
 */
export async function getRecordItem(id: string, kind?: ItemDetailKind): Promise<RecordItem | undefined> {
  if (USE_MOCK_RECORD) {
    await delay(150);
    return MOCK_RECORD_ITEMS.find((i) => i.id === id);
  }
  if (!kind) return undefined;
  const item = await patientGet<ApiItem>(`record/items/${kind}/${encodeURIComponent(id)}/`);
  return toItem(item);
}

/** REC-08: everything in the record that happened on a date (labs, vitals, medicines, imaging, visits…), newest first. */
export async function getTimeline(): Promise<TimelineEntry[]> {
  if (USE_MOCK_RECORD) {
    await delay(250);
    return buildMockTimeline();
  }
  const entries = await patientGetAll<ApiTimelineEntry>('record/timeline/');
  return entries.map(toTimelineEntry);
}
