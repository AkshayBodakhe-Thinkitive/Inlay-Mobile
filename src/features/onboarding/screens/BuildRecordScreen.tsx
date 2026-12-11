import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import type { OnboardingScreenProps } from '@/navigation/types';
import Appear from '@/shared/components/Appear/Appear';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';

import BuildingPanel from '../components/BuildingPanel/BuildingPanel';
import OnboardingScreen from '../components/OnboardingScreen/OnboardingScreen';
import RecordBlocks from '../components/RecordBlocks/RecordBlocks';
import RecordShare from '../components/RecordShare/RecordShare';
import { useBuildRecord } from '../hooks/useBuildRecord';
import { getRecordSummary } from '../services/onboardingService';
import type { RecordSummary } from '../types';

const FOLDER = require('../../../../assets/images/record-folder.png');

type Props = OnboardingScreenProps<'BuildRecord'> & { onDone: () => void };

/** Last step of setup: the record builds, then shows what was found. Finishing opens Home. */
export default function BuildRecordScreen({ navigation, route, onDone }: Props) {
  const [summary, setSummary] = useState<RecordSummary>();

  useEffect(() => {
    let active = true;
    getRecordSummary()
      .then((s) => active && setSummary(s))
      .catch(() => {}); // TODO: error state with a retry once the real endpoint exists
    return () => {
      active = false;
    };
  }, []);

  return summary ? (
    <Build
      summary={summary}
      asked={!!route.params?.asked}
      onAsk={() => navigation.navigate('WhatMattersMost')}
      onDone={onDone}
    />
  ) : (
    <View style={styles.blank} />
  );
}

type BuildProps = {
  summary: RecordSummary;
  /** What Matters Most has been answered. */
  asked: boolean;
  onAsk: () => void;
  onDone: () => void;
};

function Build({ summary, asked, onAsk, onDone }: BuildProps) {
  const build = useBuildRecord(summary);
  const { done, stage } = build;
  // Before the questions: "Continue while it builds" opens them. After them: wait for the record.
  const waiting = !done && asked;

  return (
    // No back button: leaving would restart the build.
    <OnboardingScreen
      footerTitle={done || asked ? 'See what my record does' : 'Continue while it builds'}
      footerLoading={waiting}
      onFooterPress={done ? onDone : asked ? () => {} : onAsk}>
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
          <RecordShare summary={summary} />
        </Appear>
      ) : (
        <Appear key="panel" delay={100} lift={10}>
          <BuildingPanel
            stage={stage}
            percent={build.percent}
            total={build.total}
            clinicName={summary.providers[0]}
          />
        </Appear>
      )}
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  blank: { flex: 1, backgroundColor: Colors.surface },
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
