/** What the Optimization membership adds, in the order the page lists it (spec 43). */
export type PlanBenefit = {
  id: 'plans' | 'tests' | 'daily' | 'progress' | 'physician';
  title: string;
  says: string;
};

export const PLAN_BENEFITS: readonly PlanBenefit[] = [
  {
    id: 'plans',
    title: 'Optimization plans built from your record',
    says: 'Every opportunity your results and your answers reveal, ranked by what matters most',
  },
  {
    id: 'tests',
    title: 'Tests ordered, scheduled and tracked',
    says: 'Priced before you buy, booked in the app, and never re-ordered if we already hold it',
  },
  {
    id: 'daily',
    title: 'A daily plan you can answer',
    says: 'Six topics a day, each with four ways to answer and a score that follows what you did',
  },
  {
    id: 'progress',
    title: 'Progress measured against day one',
    says: 'Week, month, six months and year, with every number paired to the point it moved from',
  },
  {
    id: 'physician',
    title: 'Your physician sees all of it',
    says: 'Every result and every change goes to their file, in a form they can keep',
  },
];
