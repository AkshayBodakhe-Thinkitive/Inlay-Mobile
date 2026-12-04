import type { HomeData } from '../types';

// Sample data for Olivia Bennett (the app spec's patient). Used until the real record API exists.
export const MOCK_HOME: HomeData = {
  patient: { preferredName: 'Liv', unreadCount: 5 },
  biologicalAge: { calendar: 45, biological: 53, drivers: 4 },
  trends: [
    {
      id: 'ldl',
      name: 'LDL cholesterol',
      value: '162',
      unit: 'mg/dL',
      direction: 'up',
      statusWord: 'Above target',
      series: [
        { value: 110, severity: 1 },
        { value: 130, severity: 1 },
        { value: 162, severity: 1 },
      ],
    },
    {
      id: 'triglycerides',
      name: 'Triglycerides',
      value: '188',
      unit: 'mg/dL',
      direction: 'up',
      statusWord: 'Above target',
      series: [
        { value: 140, severity: 0 },
        { value: 168, severity: 0.45 },
        { value: 188, severity: 1 },
      ],
    },
    {
      id: 'blood-pressure',
      name: 'Blood pressure',
      value: '134/86',
      unit: 'mmHg',
      direction: 'up',
      statusWord: 'Above target',
      series: [
        { value: 122, severity: 0 },
        { value: 127, severity: 0.2 },
        { value: 134, severity: 0.4 },
      ],
    },
    {
      id: 'bmi',
      name: 'Body mass index',
      value: '32.4',
      unit: 'kg/m²',
      direction: 'up',
      statusWord: 'Above target',
      series: [
        { value: 29, severity: 1 },
        { value: 30.4, severity: 1 },
        { value: 32.4, severity: 1 },
      ],
    },
    // Five more out-of-range results sit behind "See all 9".
    ...['HbA1c', 'Fasting glucose', 'Non-HDL cholesterol', 'ApoB', 'hs-CRP'].map((name, i) => ({
      id: `more-${i}`,
      name,
      value: '—',
      unit: '',
      direction: 'up' as const,
      statusWord: 'Above target',
      series: [
        { value: 1, severity: 0 },
        { value: 2, severity: 0.5 },
        { value: 3, severity: 1 },
      ],
    })),
  ],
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
