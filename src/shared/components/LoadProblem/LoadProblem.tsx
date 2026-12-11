import { StyleSheet, Text, View } from 'react-native';

import TextButton from '@/shared/components/TextButton/TextButton';
import type { Problem } from '@/shared/api/problem';
import { Colors } from '@/shared/constants/colors';
import { Type } from '@/shared/constants/typography';
import { checkConnection } from '@/shared/services/connection';

type Props = {
  problem: Problem | undefined;
  /** The screen's own words, for any other failure: "We couldn’t load your medicines." */
  fallback: string;
  onRetry: () => void;
};

const WORDS = {
  offline: ['No internet connection', 'Check your Wi-Fi or mobile data, then try again.'],
  server: ['Can’t reach the server', 'Please try again in a moment.'],
} as const;

/** Where a screen's data would be when it couldn't load: why, and Try again. */
export default function LoadProblem({ problem, fallback, onRetry }: Props) {
  const words = problem === 'offline' || problem === 'server' ? WORDS[problem] : undefined;

  const retry = async () => {
    await checkConnection();
    onRetry();
  };

  return (
    <View style={styles.box} accessibilityLiveRegion="polite">
      {words ? (
        <>
          <Text style={Type.title} accessibilityRole="header">
            {words[0]}
          </Text>
          <Text style={[Type.label, styles.center]}>{words[1]}</Text>
        </>
      ) : (
        <Text style={[Type.label, styles.center]}>{fallback}</Text>
      )}
      <TextButton title="Try again" onPress={() => void retry()} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', gap: 8, paddingVertical: 32, paddingHorizontal: 16 },
  center: { textAlign: 'center', color: Colors.secondary },
});
