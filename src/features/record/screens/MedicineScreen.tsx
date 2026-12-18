import { useState } from 'react';
import { View } from 'react-native';

import type { AppStackScreenProps } from '@/navigation/types';
import Button from '@/shared/components/Button/Button';
import LoadProblem from '@/shared/components/LoadProblem/LoadProblem';
import PageMessage from '@/shared/components/PageMessage/PageMessage';
import PageScreen from '@/shared/components/PageScreen/PageScreen';
import Tag from '@/shared/components/Tag/Tag';

import FactsCard from '../components/FactsCard/FactsCard';
import UpdateSheet from '../components/UpdateSheet/UpdateSheet';
import { useMedication } from '../hooks/useMedicines';
import { fullDate, shortDate } from '../utils/dates';
import { useDoctor } from '../hooks/usePractice';
import { mainList, nameOf, saidOf } from '../utils/medicines';

/** One medicine: what it is, the dose, who listed it and what other lists say. A current one lets the patient update what they take. */
export default function MedicineScreen({ route, navigation }: AppStackScreenProps<'Medicine'>) {
  const { item: m, loading, answer, problem, retry, refresh } = useMedication(route.params.id);
  const [updating, setUpdating] = useState(false);
  const doctor = useDoctor();

  const rows = m
    ? (() => {
        const line = mainList(m);
        return [
          { label: 'Medication', value: m.name },
          { label: 'Dose', value: line.dose },
          { label: 'Listed by', value: nameOf(line, doctor) },
          ...(line.date ? [{ label: 'Date', value: line.date }] : []),
          ...m.lists
            .filter((l) => l !== line)
            .map((l) => ({ label: nameOf(l, doctor), value: [l.dose, l.date && shortDate(l.date)].filter(Boolean).join(', ') })),
          ...(m.answer
            ? [
                { label: 'You said', value: saidOf(m.answer) },
                { label: 'Confirmed', value: fullDate(m.answer.answeredAt) },
              ]
            : []),
          ...(m.ended ? [{ label: 'Ended', value: m.ended }] : []),
        ];
      })()
    : [];

  return (
    <PageScreen title={m?.name ?? ''} onBack={navigation.goBack} onRefresh={refresh}>
      {loading ? (
        <PageMessage>Loading…</PageMessage>
      ) : !m ? (
        <LoadProblem problem={problem} fallback="We couldn’t find that medicine." onRetry={retry} />
      ) : (
        <>
          <View style={{ flexDirection: 'row' }}>
            <Tag tone={m.ended ? 'muted' : 'ok'}>{m.ended ? 'Past' : 'Active'}</Tag>
          </View>
          <FactsCard rows={rows} />
          {!m.ended ? <Button title="Update what you take" variant="outline" onPress={() => setUpdating(true)} /> : null}
          <UpdateSheet medicine={m} visible={updating} onClose={() => setUpdating(false)} onSave={answer} />
        </>
      )}
    </PageScreen>
  );
}
