import { Image, StyleSheet, Text, View } from 'react-native';

import type { OnboardingScreenProps } from '@/navigation/types';
import Appear from '@/shared/components/Appear/Appear';
import LoadProblem from '@/shared/components/LoadProblem/LoadProblem';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

import BuildingPanel from '../components/BuildingPanel/BuildingPanel';
import OnboardingScreen from '../components/OnboardingScreen/OnboardingScreen';
import RecordBlocks from '../components/RecordBlocks/RecordBlocks';
import RecordShare from '../components/RecordShare/RecordShare';
import { useBuildRecord, useRecordSync } from '../hooks/useBuildRecord';
import type { RecordSync } from '../types';

const FOLDER = require('../../../../assets/images/record-folder.png');

type Props = OnboardingScreenProps<'BuildRecord'> & { onDone: () => void };

/**
 * Last step of setup: the first record pull runs (polled), then shows what was found. Finishing
 * opens Home. "Continue while it builds" is fine: a notification says when the record is ready.
 */
export default function BuildRecordScreen({ navigation, route, onDone }: Props) {
  const { sync, failed, problem, retry } = useRecordSync();

  if (sync) {
    return (
      <Build
        sync={sync}
        asked={!!route.params?.asked}
        onAsk={() => navigation.navigate('WhatMattersMost')}
        onDone={onDone}
      />
    );
  }
  return (
    <View style={[styles.blank, styles.centred]}>
      {failed ? (
        <LoadProblem problem={problem} fallback="We couldn’t check on your record." onRetry={retry} />
      ) : null}
    </View>
  );
}

type BuildProps = {
  sync: RecordSync;
  /** What Matters Most has been answered. */
  asked: boolean;
  onAsk: () => void;
  onDone: () => void;
};

function Build({ sync, asked, onAsk, onDone }: BuildProps) {
  const build = useBuildRecord(sync);
  const { done, failed, stage } = build;
  // Before the questions: "Continue while it builds" opens them. After them: wait for the record.
  // A failed pull doesn't hold the patient up: the backend keeps trying.
  const waiting = !done && !failed && asked;

  return (
    // No back button: leaving would restart the build.
    <OnboardingScreen
      footerTitle={
        failed ? 'Continue' : done || asked ? 'See what my record does' : 'Continue while it builds'
      }
      footerLoading={waiting}
      onFooterPress={done || (failed && asked) ? onDone : asked ? () => {} : onAsk}>
      <View style={styles.head}>
        <View style={styles.art}>
          {done ? (
            <Appear key="folder" lift={0}>
              <Image
                source={FOLDER}
                style={styles.folder}
                resizeMode="contain"
                accessible={false}
                accessibilityIgnoresInvertColors
              />
            </Appear>
          ) : (
            <RecordBlocks size={112} />
          )}
        </View>
        {/* Remounting on the swap plays the fade and lift again. */}
        <Appear key={done ? 'ready' : 'building'} lift={6} delay={60}>
          <Text style={styles.title} accessibilityRole="header">
            {done ? 'Your record is ready' : 'Building your record'}
          </Text>
        </Appear>
      </View>

      {stage === 'done' ? (
        <Appear key="share" delay={120} lift={10}>
          <RecordShare summary={sync} />
        </Appear>
      ) : stage === 'failed' ? (
        <Appear key="failed" delay={100} lift={10}>
          <Text style={styles.failed}>
            {sync.status === 'not_connected'
              ? 'No hospital is connected yet, so there are no records to get.'
              : 'We couldn’t get your records yet. We’ll keep trying.'}
          </Text>
        </Appear>
      ) : (
        <Appear key="panel" delay={100} lift={10}>
          <BuildingPanel
            stage={stage}
            percent={build.percent}
            total={build.total}
            clinicName={sync.providers[0] ?? 'Your clinic'}
          />
        </Appear>
      )}
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  blank: { flex: 1, backgroundColor: Colors.surface },
  centred: { justifyContent: 'center', padding: 24 },
  failed: {
    fontFamily: FontFamily.regular,
    fontSize: 16,
    lineHeight: 24,
    color: Colors.muted,
    textAlign: 'center',
  },
  head: { gap: 8 },
  art: { minHeight: 140, alignItems: 'center', justifyContent: 'center', marginBottom: -8 },
  folder: { width: 112, height: 112 },
  title: {
    fontFamily: FontFamily.medium,
    fontSize: 18,
    lineHeight: 26,
    color: Colors.content,
    textAlign: 'center',
  },
});
