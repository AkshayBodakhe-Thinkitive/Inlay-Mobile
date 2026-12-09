import type { PlanOffer } from '../types';

/** The prototype's free Plan tab (Inlay-Project/docs/screen-guide/screens/plan-free.png). */
export const MOCK_PLAN_OFFER: PlanOffer = {
  questionnaires: [
    { id: 'flourishing', title: 'Flourishing questions', total: 39, minutes: 5, answered: 0, done: false },
    { id: 'sleep', title: 'Sleep questions', total: 4, minutes: 1, answered: 0, done: false },
  ],
  pastPlans: [],
};
