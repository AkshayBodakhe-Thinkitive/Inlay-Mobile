import type {
  BodySystem,
  Biomarker,
  Level,
  Medicine,
  RecordItem,
  RecordKind,
  Report,
  ResultPoint,
  Zone,
} from '../types';

// Sample record for Olivia Bennett (the app spec's patient). Used until the real record API exists.
// Values come from the prototype. Statuses are written out because the clinic, not the app, decides them.

export const MOCK_BODY_SYSTEMS: BodySystem[] = [
  { key: 'blood_sugar', label: 'Blood sugar' },
  { key: 'cholesterol', label: 'Cholesterol' },
  { key: 'pressure_weight', label: 'Pressure and weight' },
  { key: 'vitamins', label: 'Vitamins' },
];

const QUEST = 'Quest Diagnostics';
const point = (
  at: string,
  value: number,
  level: Level,
  severity = 0,
  extra: Partial<ResultPoint> = {},
): ResultPoint => ({ at, value, level, severity, source: QUEST, ...extra });

const A1C_ZONES: Zone[] = [
  { name: 'Normal', range: 'below 5.7', below: 5.7 },
  { name: 'Prediabetes', range: '5.7 to 6.4', below: 6.5 },
  { name: 'Diabetes', range: '6.5 and up' },
];

/** Out of range first, then borderline: the order the Record tab lists them. */
export const MOCK_BIOMARKERS: Biomarker[] = [
  {
    id: 'ldl',
    name: 'LDL cholesterol',
    group: 'cholesterol',
    unit: 'mg/dL',
    target: { high: 100, text: 'Below 100' },
    status: 'out',
    side: 'above',
    direction: 'up',
    statusWord: 'Above target',
    needsReview: false,
    results: [
      point('2022-04-19', 128, 'out', 1),
      point('2023-05-09', 141, 'out', 1),
      point('2024-05-14', 150, 'out', 1),
      point('2026-08-14', 162, 'out', 1),
    ],
  },
  {
    id: 'tg',
    name: 'Triglycerides',
    group: 'cholesterol',
    unit: 'mg/dL',
    target: { high: 150, text: 'Below 150' },
    status: 'out',
    side: 'above',
    direction: 'up',
    statusWord: 'Above target',
    results: [
      point('2023-05-09', 150, 'borderline'),
      point('2024-05-14', 172, 'out', 0.59),
      point('2026-08-14', 188, 'out', 1),
    ],
  },
  {
    id: 'bp',
    name: 'Blood pressure',
    group: 'pressure_weight',
    unit: 'mmHg',
    target: { high: 120, text: 'Below 120/80' },
    status: 'out',
    side: 'above',
    direction: 'up',
    statusWord: 'Above target',
    results: [
      point('2023-03-14', 124, 'borderline', 0, { shown: '124/80', source: 'Harborview Longevity Clinic' }),
      point('2024-04-23', 128, 'out', 0.27, { shown: '128/82', source: 'Harborview Longevity Clinic' }),
      point('2026-06-03', 131, 'out', 0.36, { shown: '131/84', source: 'Scripps Memorial Hospital' }),
      point('2026-08-12', 134, 'out', 0.47, { shown: '134/86', source: 'Harborview Longevity Clinic' }),
    ],
  },
  {
    id: 'bmi',
    name: 'Body mass index',
    group: 'pressure_weight',
    unit: 'kg/m²',
    target: { low: 18.5, high: 24.9, text: '18.5 to 24.9' },
    status: 'out',
    side: 'above',
    direction: 'up',
    statusWord: 'Above target',
    results: [
      point('2023-03-14', 30.2, 'out', 0.84, { source: 'Harborview Longevity Clinic' }),
      point('2024-04-23', 31.1, 'out', 1, { source: 'Harborview Longevity Clinic' }),
      point('2026-08-12', 32.4, 'out', 1, { source: 'Harborview Longevity Clinic' }),
    ],
  },
  {
    id: 'vitd',
    name: 'Vitamin D, 25 hydroxy',
    group: 'vitamins',
    unit: 'ng/mL',
    target: { low: 30, high: 100, text: '30 to 100' },
    status: 'out',
    side: 'below',
    direction: 'down',
    statusWord: 'Below target',
    minChange: 4.5,
    methodNote:
      'One result is from a home finger prick kit, measured differently from a blood draw, so it is shown but not joined to the line.',
    results: [
      point('2024-05-14', 24, 'out', 0.8, { method: 'lab' }),
      point('2026-03-21', 19, 'out', 1, { method: 'home_kit', source: 'You, home finger prick kit' }),
      point('2026-08-14', 21, 'out', 1, { method: 'lab' }),
    ],
  },
  {
    id: 'a1c',
    name: 'Hemoglobin A1c',
    group: 'blood_sugar',
    unit: '%',
    target: { high: 5.7, text: 'Below 5.7' },
    status: 'borderline',
    direction: 'up',
    statusWord: 'Borderline',
    zones: A1C_ZONES,
    results: [
      point('2022-04-19', 5.3, 'in'),
      point('2023-05-09', 5.4, 'in'),
      point('2024-05-14', 5.6, 'in'),
      point('2025-06-10', 5.7, 'borderline'),
      point('2026-08-14', 5.9, 'borderline'),
    ],
  },
  {
    id: 'hdl',
    name: 'HDL cholesterol',
    group: 'cholesterol',
    unit: 'mg/dL',
    target: { low: 50, text: '50 or above' },
    status: 'borderline',
    direction: 'steady',
    statusWord: 'Borderline',
    minChange: 2,
    results: [
      point('2023-05-09', 52, 'borderline'),
      point('2024-05-14', 51, 'borderline'),
      point('2026-08-14', 52, 'borderline'),
    ],
  },
  {
    id: 'nonhdl',
    name: 'Non-HDL cholesterol',
    group: 'cholesterol',
    unit: 'mg/dL',
    target: { high: 130, text: 'Below 130' },
    status: 'borderline',
    direction: 'up',
    statusWord: 'Borderline',
    results: [
      point('2023-05-09', 120, 'in'),
      point('2024-05-14', 124, 'in'),
      point('2026-08-14', 127, 'borderline'),
    ],
  },
  {
    id: 'crp',
    name: 'hs-CRP',
    group: 'blood_sugar',
    unit: 'mg/L',
    target: { high: 3, text: 'Below 3.0' },
    status: 'borderline',
    direction: 'up',
    statusWord: 'Borderline',
    results: [
      point('2023-05-09', 2.1, 'in'),
      point('2024-05-14', 2.5, 'borderline'),
      point('2026-08-14', 2.8, 'borderline'),
    ],
  },
];

export const MOCK_REPORTS: Report[] = [
  {
    id: 'ct-chest-2024-09-24',
    title: 'CT chest',
    from: 'Scripps Memorial',
    date: 'Sep 24, 2024',
    orderedBy: 'Dr. Maya Patel',
    summary:
      'This CT looked at your lungs and the large artery in your chest. Aortic aneurysm is 4.2 cm, the first time it was measured here.',
    pages: 4,
  },
];

const CLINIC = 'Harborview Longevity Clinic';
const SCRIPPS = 'Scripps Memorial Hospital';
const fact = (label: string, value: string) => ({ label, value });

export const MOCK_RECORD_ITEMS: RecordItem[] = [
  // Conditions
  { id: 'obesity', kind: 'conditions', title: 'Obesity, class 1', meta: 'Since 2024, Dr. Patel',
    facts: [fact('Since', '2024'), fact('Listed by', 'Dr. Patel’s list')], source: { name: CLINIC, lastUpdated: 'Aug 12, 2026' } },
  { id: 'prediabetes', kind: 'conditions', title: 'Prediabetes', meta: 'Since 2023, Dr. Patel',
    facts: [fact('Since', '2023'), fact('Listed by', 'Dr. Patel’s list')], source: { name: CLINIC, lastUpdated: 'Aug 12, 2026' } },
  { id: 'lipids', kind: 'conditions', title: 'Hyperlipidemia', meta: 'Since 2022, Dr. Patel',
    facts: [fact('Since', '2022'), fact('Listed by', 'Dr. Patel’s list')], source: { name: CLINIC, lastUpdated: 'Aug 12, 2026' } },
  { id: 'elevated-bp', kind: 'conditions', title: 'Elevated blood pressure', meta: 'Since 2025, Dr. Patel',
    caution: 'Records differ',
    facts: [fact('Since', '2025'), fact('Listed by', 'Dr. Patel’s list'), fact('Scripps Memorial', 'Lists this as high blood pressure')],
    source: { name: `${CLINIC} and ${SCRIPPS}`, lastUpdated: 'Aug 12, 2026' } },
  { id: 'rhinitis', kind: 'conditions', title: 'Seasonal allergic rhinitis', meta: 'Since 2015, Dr. Patel',
    facts: [fact('Since', '2015'), fact('Listed by', 'Dr. Patel’s list')], source: { name: CLINIC, lastUpdated: 'Aug 12, 2026' } },
  // Visits
  { id: 'annual', kind: 'visits', date: '2026-08-12', title: 'Annual physical', meta: `${CLINIC}, Aug 12, 2026`,
    facts: [fact('Where', CLINIC), fact('Date', 'Aug 12, 2026'), fact('Seen by', 'Dr. Maya Patel')],
    source: { name: CLINIC, lastUpdated: 'Aug 12, 2026' } },
  { id: 'cardiology', kind: 'visits', date: '2026-07-21', title: 'Cardiology visit', meta: 'Dr. Lee, Pacific Heart, Jul 21, 2026',
    providedBy: 'Outside your clinic',
    facts: [fact('Where', 'Pacific Heart'), fact('Date', 'Jul 21, 2026'), fact('Seen by', 'Dr. Lee')],
    source: { name: 'Pacific Heart', lastUpdated: 'Jul 21, 2026' } },
  { id: 'urgent', kind: 'visits', date: '2026-06-03', title: 'Urgent care visit', meta: `${SCRIPPS}, Jun 3, 2026`,
    providedBy: 'Outside your clinic',
    facts: [fact('Where', SCRIPPS), fact('Date', 'Jun 3, 2026')], source: { name: SCRIPPS, lastUpdated: 'Jun 3, 2026' } },
  { id: 'annual-25', kind: 'visits', date: '2025-04-08', title: 'Annual physical', meta: `${CLINIC}, Apr 8, 2025`,
    facts: [fact('Where', CLINIC), fact('Date', 'Apr 8, 2025'), fact('Seen by', 'Dr. Maya Patel')],
    source: { name: CLINIC, lastUpdated: 'Apr 8, 2025' } },
  // Allergies
  { id: 'penicillin', kind: 'allergies', title: 'Penicillin', meta: 'Hives, on both lists',
    facts: [fact('Reaction', 'Hives'), fact('Type', 'Drug allergy'), fact('On Dr. Patel’s list', 'Yes')],
    source: { name: `${CLINIC} and ${SCRIPPS}`, lastUpdated: 'Aug 12, 2026' } },
  { id: 'sulfa', kind: 'allergies', title: 'Sulfa drugs', meta: 'Rash, Scripps Memorial only',
    caution: 'Records differ',
    facts: [fact('Reaction', 'Rash'), fact('Type', 'Drug allergy'), fact('On Dr. Patel’s list', 'No')],
    source: { name: SCRIPPS, lastUpdated: 'Jun 3, 2026' } },
  // Immunizations
  { id: 'flu', kind: 'immunizations', date: '2025-10', title: 'Influenza', meta: 'Oct 2025',
    facts: [fact('Date', 'Oct 2025')], source: { name: CLINIC, lastUpdated: 'Oct 2025' } },
  { id: 'covid', kind: 'immunizations', date: '2025-10', title: 'COVID-19', meta: 'Oct 2025',
    facts: [fact('Date', 'Oct 2025')], source: { name: CLINIC, lastUpdated: 'Oct 2025' } },
  { id: 'tdap', kind: 'immunizations', date: '2019-01', title: 'Tdap', meta: 'Jan 2019',
    facts: [fact('Date', 'Jan 2019')], source: { name: CLINIC, lastUpdated: 'Jan 2019' } },
  { id: 'hepb', kind: 'immunizations', date: '1999', title: 'Hepatitis B, 3 doses', meta: '1999',
    facts: [fact('Date', '1999')], source: { name: CLINIC, lastUpdated: '1999' } },
  // Procedures
  { id: 'ecg', kind: 'procedures', date: '2026-06-03', title: 'Electrocardiogram', meta: `${SCRIPPS}, Jun 3, 2026`,
    facts: [fact('Where', SCRIPPS), fact('Date', 'Jun 3, 2026')], source: { name: SCRIPPS, lastUpdated: 'Jun 3, 2026' } },
  { id: 'biopsy', kind: 'procedures', date: '2021-10', title: 'Skin biopsy, left shoulder', meta: `${CLINIC}, Oct 2021`,
    facts: [fact('Where', CLINIC), fact('Date', 'Oct 2021')], source: { name: CLINIC, lastUpdated: 'Oct 2021' } },
  { id: 'knee', kind: 'procedures', date: '2019-02', title: 'Knee arthroscopy, right', meta: `${SCRIPPS}, Feb 2019`,
    facts: [fact('Where', SCRIPPS), fact('Date', 'Feb 2019')], source: { name: SCRIPPS, lastUpdated: 'Feb 2019' } },
  // Tests and orders
  { id: 'ct-chest', kind: 'tests', date: '2024-09-24', title: 'CT chest', meta: 'Scripps Memorial, Sep 24, 2024',
    reportId: 'ct-chest-2024-09-24',
    facts: [fact('From', 'Scripps Memorial'), fact('Date', 'Sep 24, 2024')], source: { name: SCRIPPS, lastUpdated: 'Sep 24, 2024' } },
  { id: 'lipid-panel', kind: 'tests', date: '2026-08-14', title: 'Lipid and metabolic panel', meta: 'Quest, Aug 14, 2026',
    facts: [fact('From', 'Quest Diagnostics'), fact('Date', 'Aug 14, 2026'), fact('Ordered by', 'Dr. Maya Patel')],
    source: { name: QUEST, lastUpdated: 'Aug 14, 2026' } },
  // Sample DEXA scan (body composition and bone density), so the timeline shows one.
  { id: 'dexa', kind: 'tests', date: '2026-03-10', title: 'DEXA body composition', meta: `${CLINIC}, Mar 10, 2026`,
    facts: [
      fact('Date', 'Mar 10, 2026'),
      fact('Where', CLINIC),
      fact('Body fat', '34%'),
      fact('Lean mass', '41.2 kg'),
      fact('Visceral fat', '1.3 kg'),
      fact('Bone density', 'T-score −0.4, normal'),
      fact('Ordered by', 'Dr. Maya Patel'),
    ],
    source: { name: CLINIC, lastUpdated: 'Mar 10, 2026' } },
];

export const MOCK_CATEGORIES: { key: 'biomarkers' | 'medicines' | RecordKind; label: string }[] = [
  { key: 'biomarkers', label: 'Biomarkers' },
  { key: 'tests', label: 'Tests and orders' },
  { key: 'medicines', label: 'Medicines' },
  { key: 'conditions', label: 'Conditions' },
  { key: 'visits', label: 'Visits' },
  { key: 'allergies', label: 'Allergies' },
  { key: 'immunizations', label: 'Immunizations' },
  { key: 'procedures', label: 'Procedures' },
];

export const MOCK_MEDICINES: Medicine[] = [
  { id: 'atorvastatin', name: 'Atorvastatin', kind: 'medicine',
    lists: [{ origin: 'doctor', dose: '20 mg once a day', date: 'Aug 12, 2026' }, { origin: 'hospital', dose: '10 mg once a day', date: 'Jun 3, 2026' }] },
  { id: 'lisinopril', name: 'Lisinopril', kind: 'medicine', lists: [{ origin: 'hospital', dose: '10 mg once a day', date: 'Jun 3, 2026' }] },
  { id: 'amlodipine', name: 'Amlodipine', kind: 'medicine', lists: [{ origin: 'hospital', dose: '5 mg once a day', date: 'Jun 3, 2026' }] },
  { id: 'cetirizine', name: 'Cetirizine', kind: 'medicine', lists: [{ origin: 'doctor', dose: '10 mg when needed', date: 'Aug 12, 2026' }] },
  { id: 'metformin', name: 'Metformin', kind: 'medicine', lists: [{ origin: 'doctor', dose: '500 mg twice a day', date: 'Aug 12, 2026' }] },
  { id: 'fluticasone', name: 'Fluticasone nasal spray', kind: 'medicine', lists: [{ origin: 'doctor', dose: '2 sprays once a day', date: 'Aug 12, 2026' }] },
  { id: 'vitamin-d', name: 'Vitamin D3', kind: 'supplement', lists: [{ origin: 'you', dose: '2,000 IU once a day', date: 'Sep 29, 2026' }] },
  { id: 'fish-oil', name: 'Fish oil', kind: 'supplement', lists: [{ origin: 'you', dose: '1,000 mg once a day', date: 'Sep 29, 2026' }] },
  { id: 'ibuprofen', name: 'Ibuprofen', kind: 'medicine', lists: [{ origin: 'hospital', dose: '400 mg when needed', date: 'Jun 3, 2026' }],
    ended: 'Short course, finished' },
];
