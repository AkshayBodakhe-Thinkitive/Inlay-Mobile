export type QuestionnaireId = 'flourishing' | 'sleep';

/** One questionnaire the patient answers before seeing what we found. */
export type PlanQuestionnaire = {
  id: QuestionnaireId;
  title: string;
  /** How many questions it has, and roughly how long it takes. */
  total: number;
  minutes: number;
  answered: number;
  done: boolean;
};

/** A plan the patient had before (a cancelled member), kept by version. */
export type PastPlan = { version: number; started: string };

/** What the free Plan tab needs: the questionnaires' progress and any past plans. */
export type PlanOffer = {
  questionnaires: PlanQuestionnaire[];
  pastPlans: PastPlan[];
};
