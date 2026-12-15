import { ActivityIndicator, StyleSheet, Text } from 'react-native';

import type { OnboardingScreenProps } from '@/navigation/types';
import LoadProblem from '@/shared/components/LoadProblem/LoadProblem';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

import ConnectPopup from '../components/ConnectPopup/ConnectPopup';
import HospitalSheet from '../components/HospitalSheet/HospitalSheet';
import OnboardingScreen from '../components/OnboardingScreen/OnboardingScreen';
import SourceCard from '../components/SourceCard/SourceCard';
import { useConnectRecords } from '../hooks/useConnectRecords';

/**
 * Connect your health records: Connect on a record system opens its hospital list; picking a
 * hospital opens its patient-portal login, and the popup follows the connection until it settles.
 * Continue unlocks once one hospital is connected (the backend keeps setup here until then).
 */
export default function ConnectRecordsScreen({ navigation }: OnboardingScreenProps<'ConnectRecords'>) {
  const form = useConnectRecords();

  return (
    <OnboardingScreen
      title="Connect your health records"
      onBack={navigation.canGoBack() ? navigation.goBack : undefined}
      footerTitle="Continue"
      onFooterPress={() => navigation.navigate('UpdatesAboutCare')}
      footerDisabled={!form.canContinue}
      onRefresh={form.refresh}>
      <Text style={styles.intro}>
        Link the record system your doctors use, and your results, medicines and visits arrive on
        their own.
      </Text>
      {form.loading ? (
        <ActivityIndicator color={Colors.primary} style={styles.loading} />
      ) : form.failed ? (
        <LoadProblem
          problem={form.problem}
          fallback="We couldn’t load the record systems."
          onRetry={form.retry}
        />
      ) : (
        form.sources.map((source) => (
          <SourceCard
            key={source.id}
            source={source}
            disabled={!!form.state}
            onConnect={() => form.choose(source)}
          />
        ))
      )}
      <HospitalSheet source={form.picking} onPick={form.pickHospital} onClose={form.closePicker} />
      <ConnectPopup state={form.state} onClose={form.dismiss} onRetry={form.tryAgain} />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  intro: {
    fontFamily: FontFamily.regular,
    fontSize: 16,
    lineHeight: 24,
    color: Colors.muted,
    marginTop: -8,
  },
  loading: { paddingVertical: 24 },
});
