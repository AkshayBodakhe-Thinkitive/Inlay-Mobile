import { StyleSheet, Text, View } from 'react-native';

import type { AppStackScreenProps } from '@/navigation/types';
import LoadProblem from '@/shared/components/LoadProblem/LoadProblem';
import PageMessage from '@/shared/components/PageMessage/PageMessage';
import PageScreen from '@/shared/components/PageScreen/PageScreen';
import Section from '@/shared/components/Section/Section';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

import FactsCard from '../components/FactsCard/FactsCard';
import ReportImages from '../components/ReportImages/ReportImages';
import { useReport } from '../hooks/useRecord';
import { REPORT_IMAGES } from '../utils/reportImages';

/** One imaging report written up for the patient: where and when it was done, what it says in plain words, and its images. */
export default function ReportScreen({ route, navigation }: AppStackScreenProps<'Report'>) {
  const { data: report, loading, problem, retry, refresh } = useReport(route.params.id);
  const images = report ? (REPORT_IMAGES[report.id] ?? []) : [];

  return (
    <PageScreen title={report?.title ?? ''} onBack={navigation.goBack} onRefresh={refresh}>
      {loading ? (
        <PageMessage>Loading…</PageMessage>
      ) : !report ? (
        <LoadProblem problem={problem} fallback="We couldn’t find that report." onRetry={retry} />
      ) : (
        <>
          <FactsCard
            rows={[
              { label: 'From', value: report.from },
              { label: 'Date', value: report.date },
              { label: 'Ordered by', value: report.orderedBy },
            ]}
          />
          <Section title="In plain words">
            <View style={styles.card}>
              <Text style={styles.impression}>{report.summary}</Text>
            </View>
          </Section>
          {images.length > 0 ? (
            <Section title="Images">
              <ReportImages images={images} />
            </Section>
          ) : null}
        </>
      )}
    </PageScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.cardFill,
    borderRadius: 8,
    padding: 12,
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)',
  },
  impression: { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 22, color: Colors.content },
});
