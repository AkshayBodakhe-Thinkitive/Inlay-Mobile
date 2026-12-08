import { MOCK_BIOMARKERS } from '@/features/record/mock/recordMocks';

import type { HomeData, Trend } from '../types';

/** Every out-of-range or borderline result, from the same sample as the Record tab: the last three results each. */
const TRENDS: Trend[] = MOCK_BIOMARKERS.map((b) => {
  const latest = b.results[b.results.length - 1];
  return {
    id: b.id,
    name: b.name,
    value: latest.shown ?? String(latest.value),
    unit: b.unit,
    direction: b.side === 'below' || b.direction === 'down' ? 'down' : 'up',
    statusWord: b.statusWord,
    series: b.results
      .filter((r) => r.method !== 'home_kit')
      .slice(-3)
      .map((r) => ({ value: r.value, severity: r.severity, level: r.level })),
  };
});

// Sample data for Olivia Bennett (the app spec's patient). Used until the real record API exists.
export const MOCK_HOME: HomeData = {
  patient: { preferredName: 'Liv', unreadCount: 5 },
  biologicalAge: { calendar: 45, biological: 53, drivers: 4 },
  trends: TRENDS,
  upcoming: [
    {
      id: 'review',
      title: 'Record review by Dr. Patel',
      meta: 'No visit needed',
      icon: 'calendar',
      date: { top: 'Dec', day: '8' },
    },
  ],
  newInRecord: {
    rows: [
      {
        id: 'urgent-care',
        title: 'Urgent care visit',
        meta: 'Scripps Memorial Hospital, Jun 3',
        icon: 'calendar',
        tag: { label: 'Outside your clinic', tone: 'muted' },
      },
      {
        id: 'cardiology',
        title: 'Cardiology visit',
        meta: 'Dr. Lee, Pacific Heart, Jul 21',
        icon: 'calendar',
        tag: { label: 'Outside your clinic', tone: 'muted' },
      },
    ],
    note: 'Now in your record. Dr. Patel can see it.',
  },
  medicines: {
    rows: [
      {
        id: 'atorvastatin',
        title: 'Atorvastatin',
        meta: '20 mg once a day, Dr. Patel',
        icon: 'pill',
        differs: true,
      },
    ],
    supplements: 'Supplements: Vitamin D3, Fish oil',
  },
  todo: [
    {
      id: 'flourishing',
      title: 'Answer the flourishing questions',
      meta: '39 questions, about 5 minutes',
      icon: 'file',
    },
    {
      id: 'sleep',
      title: 'Answer the sleep questions',
      meta: '4 questions, about 1 minute',
      icon: 'file',
    },
    {
      id: 'mammogram',
      title: 'Book your mammogram',
      meta: 'Dr. Patel ordered it on Mar 4',
      icon: 'flask',
      tag: { label: 'Overdue', tone: 'clay' },
    },
  ],
  aiCreditUsed: 0,
};
