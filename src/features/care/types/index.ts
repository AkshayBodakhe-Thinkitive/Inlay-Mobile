/** The color family of a category's icon tile. */
export type CareHue = 'teal' | 'red' | 'amber' | 'green' | 'blue';

export type CareCategoryId =
  | 'lab'
  | 'body'
  | 'imaging'
  | 'cancer'
  | 'brain'
  | 'sleep'
  | 'devices'
  | 'programmes'
  | 'home';

/** One group of what the patient's physician can order, with its lowest price. */
export type CareCategory = {
  id: CareCategoryId;
  title: string;
  /** What it covers, then the partners behind it: "12 panels · Quest, Labcorp, Boston Heart". */
  meta: string;
  /** The lowest price in whole dollars. */
  price: number;
  /** The one price there is (no "from"), e.g. the sleep study. */
  exact?: boolean;
  hue: CareHue;
};

export type CareCatalog = { categories: CareCategory[] };
