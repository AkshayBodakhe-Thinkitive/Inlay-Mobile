import type { AppStackScreenProps } from '@/navigation/types';
import PageMessage from '@/shared/components/PageMessage/PageMessage';
import PageScreen from '@/shared/components/PageScreen/PageScreen';

import MedicinesView from '../components/MedicinesView/MedicinesView';
import { useMedications } from '../hooks/useMedicines';

/** Every medicine and supplement in one place. Where the lists disagree, the patient says what they really take. */
export default function MedicationsScreen({ navigation }: AppStackScreenProps<'Medications'>) {
  const { items, needs, loading, answer } = useMedications();

  return (
    <PageScreen title="Your medicines" onBack={navigation.goBack}>
      {loading ? (
        <PageMessage>Loading…</PageMessage>
      ) : !items ? (
        <PageMessage>We couldn’t load your medicines.</PageMessage>
      ) : (
        <MedicinesView
          items={items}
          needs={needs}
          onAnswer={(id, a) => void answer(id, a)}
          onOpen={(m) => navigation.navigate('Medicine', { id: m.id })}
        />
      )}
    </PageScreen>
  );
}
