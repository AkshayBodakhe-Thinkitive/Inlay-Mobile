import type { CareCatalog } from '../types';

/** The prototype's Care tab (Inlay-Project/docs/screen-guide/screens/care.png). */
export const MOCK_CARE_CATALOG: CareCatalog = {
  categories: [
    { id: 'lab', title: 'Laboratory', meta: '12 panels · Quest, Labcorp, Boston Heart', price: 39, hue: 'teal' },
    { id: 'body', title: 'Body composition & metabolism', meta: 'DEXA, RMR, VO₂ max · Fitnescity', price: 129, hue: 'red' },
    { id: 'imaging', title: 'Imaging', meta: 'MRI, CT, whole-body · SimonMed, RAYUS', price: 99, hue: 'teal' },
    { id: 'cancer', title: 'Cancer screening', meta: 'Galleri, Shield, hereditary · GRAIL, Guardant', price: 249, hue: 'red' },
    { id: 'brain', title: 'Brain health', meta: 'AD-Detect, ApoE, ATN · Quest, Labcorp', price: 149, hue: 'amber' },
    { id: 'sleep', title: 'Sleep', meta: 'Two-night home study · Lofta', price: 299, exact: true, hue: 'amber' },
    { id: 'devices', title: 'Devices & wearables', meta: 'CGM, ring, cuff, scale · Dexcom, Oura', price: 79, hue: 'teal' },
    { id: 'programmes', title: 'Programmes', meta: 'SMART, nutrition, movement · Benson–Henry', price: 100, hue: 'green' },
    { id: 'home', title: 'Home & care products', meta: 'Supplies, meals, transport · Medline', price: 19, hue: 'blue' },
  ],
};
