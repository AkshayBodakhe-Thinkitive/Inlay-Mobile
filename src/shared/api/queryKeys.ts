/*
 * The root of every TanStack Query key, one per area of server data. Features build their keys
 * under these (e.g. [...QUERY_ROOTS.record, 'biomarker', id]), so one feature can refresh
 * another's data without importing it: answering a medicine refreshes Home with
 * invalidateQueries({ queryKey: QUERY_ROOTS.home }).
 */
export const QUERY_ROOTS = {
  home: ['home'],
  me: ['me'],
  notifications: ['notifications'],
  record: ['record'],
  medications: ['medications'],
  todo: ['todo'],
  plan: ['plan'],
  care: ['care'],
} as const;
