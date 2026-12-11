import { View } from 'react-native';

import type { AppStackScreenProps } from '@/navigation/types';
import LoadProblem from '@/shared/components/LoadProblem/LoadProblem';
import PageMessage from '@/shared/components/PageMessage/PageMessage';
import PageScreen from '@/shared/components/PageScreen/PageScreen';
import Section from '@/shared/components/Section/Section';
import Tag from '@/shared/components/Tag/Tag';

import FactsCard from '../components/FactsCard/FactsCard';
import { useRecordItem } from '../hooks/useRecord';

/** One thing in the record (an allergy, a visit, a condition…): its facts, and where they came from. Read-only. */
export default function RecordItemScreen({ route, navigation }: AppStackScreenProps<'RecordItem'>) {
  const { data: item, loading, problem, retry, refresh } = useRecordItem(route.params.id);

  return (
    <PageScreen title={item?.title ?? ''} onBack={navigation.goBack} onRefresh={refresh}>
      {loading ? (
        <PageMessage>Loading…</PageMessage>
      ) : !item ? (
        <LoadProblem problem={problem} fallback="We couldn’t find that item." onRetry={retry} />
      ) : (
        <>
          {item.providedBy ? (
            <View style={{ flexDirection: 'row' }}>
              <Tag tone="muted">{item.providedBy}</Tag>
            </View>
          ) : null}
          <FactsCard rows={item.facts} />
          {item.source ? (
            <Section title="Source">
              <FactsCard
                rows={[
                  { label: 'Source', value: item.source.name },
                  { label: 'Last updated', value: item.source.lastUpdated },
                ]}
              />
            </Section>
          ) : null}
        </>
      )}
    </PageScreen>
  );
}
