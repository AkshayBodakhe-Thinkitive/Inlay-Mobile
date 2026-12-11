import { apiClient } from '@/shared/api/client';
import { USE_MOCK } from '@/shared/config/env';
import { delay } from '@/shared/utils/delay';

import {
  MOCK_BIOMARKERS,
  MOCK_BODY_SYSTEMS,
  MOCK_CATEGORIES,
  MOCK_RECORD_ITEMS,
  MOCK_REPORTS,
} from '../mock/recordMocks';
import { buildMockTimeline } from '../mock/timelineMocks';
import type { BodySystem, Biomarker, RecordItem, RecordKind, Report, TimelineEntry } from '../types';

/*
 * Each function checks USE_MOCK first. The endpoint paths follow the Milestone 1 API reference
 * (docs/BE_docs/milestone-1-api-reference.md): REC-02 to REC-08.
 */

export type RecordCategory = { key: 'biomarkers' | 'medicines' | RecordKind; label: string };

/** REC-05: the sections of the record the patient can move between. */
export async function getRecordCategories(): Promise<RecordCategory[]> {
  if (USE_MOCK) return MOCK_CATEGORIES;
  const { data } = await apiClient.get<{ categories: RecordCategory[] }>('/api/record/categories');
  return data.categories;
}

/** REC-02: every biomarker (out of range first, then borderline) and the body-system chips. */
export async function getBiomarkers(): Promise<{ groups: BodySystem[]; items: Biomarker[] }> {
  if (USE_MOCK) {
    await delay(250);
    return { groups: MOCK_BODY_SYSTEMS, items: MOCK_BIOMARKERS };
  }
  const { data } = await apiClient.get<{ groups: BodySystem[]; items: Biomarker[] }>('/api/record/biomarkers');
  return data;
}

/** REC-03: one biomarker with every result. Resolves to undefined when the id is unknown. */
export async function getBiomarker(id: string): Promise<Biomarker | undefined> {
  if (USE_MOCK) {
    await delay(200);
    return MOCK_BIOMARKERS.find((b) => b.id === id);
  }
  const { data } = await apiClient.get<Biomarker>(`/api/record/biomarkers/${id}`);
  return data;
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
  if (USE_MOCK) {
    await delay(200);
    return MOCK_RECORD_ITEMS.filter((i) => i.kind === kind);
  }
  const { data } = await apiClient.get<{ items: RecordItem[] }>('/api/record/items', { params: { kind } });
  return data.items;
}

/** REC-07: one record item with its facts and source. */
export async function getRecordItem(id: string): Promise<RecordItem | undefined> {
  if (USE_MOCK) {
    await delay(150);
    return MOCK_RECORD_ITEMS.find((i) => i.id === id);
  }
  const { data } = await apiClient.get<RecordItem>(`/api/record/items/${id}`);
  return data;
}

/** REC-08: everything in the record that happened on a date (labs, vitals, medicines, imaging, visits…), newest first. */
export async function getTimeline(): Promise<TimelineEntry[]> {
  if (USE_MOCK) {
    await delay(250);
    return buildMockTimeline();
  }
  const { data } = await apiClient.get<{ entries: TimelineEntry[] }>('/api/record/timeline');
  return data.entries;
}
