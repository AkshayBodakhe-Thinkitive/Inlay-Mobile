import { Colors } from '@/shared/constants/colors';

import type { RecordKind } from '../types';

export type ShareSlice = { label: string; count: number; tone: string };

const count = (kinds: RecordKind[], key: string) => kinds.find((k) => k.key === key)?.count ?? 0;

export const totalRecords = (kinds: RecordKind[]) => kinds.reduce((sum, k) => sum + k.count, 0);

/** The finished record by share: the three biggest kinds, then everything else. */
export function shareSlices(kinds: RecordKind[]): ShareSlice[] {
  const labs = count(kinds, 'Observation.lab');
  const vitals = count(kinds, 'Observation.vital');
  const visits = count(kinds, 'Encounter');
  return [
    { label: 'Lab results', count: labs, tone: Colors.primary },
    { label: 'Vitals', count: vitals, tone: Colors.tealMid },
    { label: 'Visits', count: visits, tone: Colors.primaryHalo },
    {
      label: 'Everything else',
      count: totalRecords(kinds) - labs - vitals - visits,
      tone: Colors.slate,
    },
  ];
}

/** The kinds shown as chips on the finished record, in the order they landed. */
const CHIP_KEYS = [
  'Observation.lab',
  'Observation.vital',
  'Encounter',
  'MedicationStatement',
  'Condition',
  'AllergyIntolerance',
  'DocumentReference',
  'ImagingStudy',
];

/** Imaging, once the pull brought some (the design shows it dimmed while there is none). */
export const IMAGING_KEY = 'ImagingStudy';

export const chipKinds = (kinds: RecordKind[]) =>
  CHIP_KEYS.map((key) => kinds.find((k) => k.key === key)).filter((k): k is RecordKind => !!k);
