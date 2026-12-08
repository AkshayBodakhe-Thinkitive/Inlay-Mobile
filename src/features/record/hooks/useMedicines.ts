import { useCallback, useEffect, useState } from 'react';

import { answerMedication, getMedication, getMedications } from '../services/medicationService';
import type { Medicine, MedicineAnswer } from '../types';
import { differs } from '../utils/medicines';

export function useMedications() {
  const [items, setItems] = useState<Medicine[]>();
  const [failed, setFailed] = useState(false);
  // The medicines that needed an answer when the list first opened. Kept fixed, so a card the
  // patient answers stays where it is instead of jumping to another chip.
  const [needs, setNeeds] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    getMedications()
      .then((list) => {
        if (!active) return;
        setItems(list);
        setNeeds(list.filter((m) => differs(m) && !m.answer).map((m) => m.id));
      })
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);

  /** Saves what the patient takes, then refreshes the list so the answer shows. */
  const answer = useCallback(async (id: string, a: MedicineAnswer) => {
    await answerMedication(id, a);
    setItems(await getMedications());
  }, []);

  return { items, needs, loading: !items && !failed, failed, answer };
}

export function useMedication(id: string) {
  const [state, setState] = useState<{ key: string; item?: Medicine; failed?: boolean }>();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let active = true;
    getMedication(id)
      .then((item) => active && setState({ key: `${id}:${tick}`, item }))
      .catch(() => active && setState({ key: `${id}:${tick}`, failed: true }));
    return () => {
      active = false;
    };
  }, [id, tick]);

  const current = state?.key === `${id}:${tick}` ? state : undefined;

  const answer = useCallback(
    async (a: MedicineAnswer) => {
      await answerMedication(id, a);
      setTick((t) => t + 1);
    },
    [id],
  );

  return { item: current?.item, loading: !current, failed: !!current?.failed, answer };
}
