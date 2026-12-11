import type { AppStackScreenProps } from '@/navigation/types';
import AskButton from '@/shared/components/AskButton/AskButton';
import LoadProblem from '@/shared/components/LoadProblem/LoadProblem';
import PageMessage from '@/shared/components/PageMessage/PageMessage';
import PageScreen from '@/shared/components/PageScreen/PageScreen';

import NoteBanner from '../components/NoteBanner/NoteBanner';
import OverTimeChart from '../components/OverTimeChart/OverTimeChart';
import ReadoutCard from '../components/ReadoutCard/ReadoutCard';
import { useDoctor } from '../hooks/usePractice';
import { useBiomarker } from '../hooks/useRecord';

/** One biomarker: where the latest result sits against its range, and how it has moved over time. */
export default function BiomarkerScreen({ route, navigation }: AppStackScreenProps<'Biomarker'>) {
  const { data: b, loading, problem, retry, refresh } = useBiomarker(route.params.id);
  const doctor = useDoctor();

  return (
    <PageScreen
      title={b?.name ?? ''}
      onBack={navigation.goBack} onRefresh={refresh}
      // TODO: open the assistant about this marker once that screen exists.
      footer={b ? <AskButton about={b.name} /> : undefined}>
      {loading ? (
        <PageMessage>Loading…</PageMessage>
      ) : !b ? (
        <LoadProblem problem={problem} fallback="We couldn’t find that result." onRetry={retry} />
      ) : (
        <>
          <ReadoutCard biomarker={b} doctor={doctor} />
          <OverTimeChart biomarker={b} />
          {b.methodNote ? <NoteBanner>{b.methodNote}</NoteBanner> : null}
        </>
      )}
    </PageScreen>
  );
}
