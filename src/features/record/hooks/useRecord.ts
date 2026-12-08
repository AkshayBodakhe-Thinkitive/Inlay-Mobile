import { useEffect, useState } from 'react';

import {
  getBiomarker,
  getBiomarkers,
  getRecordCategories,
  getRecordItem,
  getRecordItems,
  getReport,
  type RecordCategory,
} from '../services/recordService';
import type { BodySystem, Biomarker, RecordItem, RecordKind, Report } from '../types';

/** What a load has produced, tagged with the request it answers so a stale answer is never shown. */
type Loaded<T> = { key: string; data?: T; failed?: boolean };

function result<T>(state: Loaded<T> | undefined, key: string) {
  const current = state?.key === key ? state : undefined;
  return { data: current?.data, failed: !!current?.failed, loading: !current };
}

export function useBiomarkers() {
  const [state, setState] = useState<Loaded<{ groups: BodySystem[]; items: Biomarker[] }>>();
  useEffect(() => {
    let active = true;
    getBiomarkers()
      .then((data) => active && setState({ key: 'all', data }))
      .catch(() => active && setState({ key: 'all', failed: true }));
    return () => {
      active = false;
    };
  }, []);
  return result(state, 'all');
}

export function useBiomarker(id: string) {
  const [state, setState] = useState<Loaded<Biomarker | undefined>>();
  useEffect(() => {
    let active = true;
    getBiomarker(id)
      .then((data) => active && setState({ key: id, data }))
      .catch(() => active && setState({ key: id, failed: true }));
    return () => {
      active = false;
    };
  }, [id]);
  return result(state, id);
}

export function useReport(id: string) {
  const [state, setState] = useState<Loaded<Report | undefined>>();
  useEffect(() => {
    let active = true;
    getReport(id)
      .then((data) => active && setState({ key: id, data }))
      .catch(() => active && setState({ key: id, failed: true }));
    return () => {
      active = false;
    };
  }, [id]);
  return result(state, id);
}

export function useRecordItems(kind: RecordKind) {
  const [state, setState] = useState<Loaded<RecordItem[]>>();
  useEffect(() => {
    let active = true;
    getRecordItems(kind)
      .then((data) => active && setState({ key: kind, data }))
      .catch(() => active && setState({ key: kind, failed: true }));
    return () => {
      active = false;
    };
  }, [kind]);
  return result(state, kind);
}

export function useRecordItem(id: string) {
  const [state, setState] = useState<Loaded<RecordItem | undefined>>();
  useEffect(() => {
    let active = true;
    getRecordItem(id)
      .then((data) => active && setState({ key: id, data }))
      .catch(() => active && setState({ key: id, failed: true }));
    return () => {
      active = false;
    };
  }, [id]);
  return result(state, id);
}

export function useRecordCategories() {
  const [state, setState] = useState<Loaded<RecordCategory[]>>();
  useEffect(() => {
    let active = true;
    getRecordCategories()
      .then((data) => active && setState({ key: 'all', data }))
      .catch(() => active && setState({ key: 'all', failed: true }));
    return () => {
      active = false;
    };
  }, []);
  return result(state, 'all');
}
