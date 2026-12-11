import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { AppScreenProps } from '@/navigation/types';
import Button from '@/shared/components/Button/Button';
import { useTabBarClearance } from '@/shared/components/GlassTabBar/GlassTabBar';
import { IconBack } from '@/shared/components/Icons/Icons';
import PageGround from '@/shared/components/PageGround/PageGround';
import LoadProblem from '@/shared/components/LoadProblem/LoadProblem';
import PageMessage from '@/shared/components/PageMessage/PageMessage';
import RowCard from '@/shared/components/RowCard/RowCard';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Type } from '@/shared/constants/typography';
import { usePullToRefresh } from '@/shared/hooks/usePullToRefresh';

import BenefitCard from '../components/BenefitCard/BenefitCard';
import QuestionRow from '../components/QuestionRow/QuestionRow';
import { PLAN_BENEFITS } from '../constants/benefits';
import { usePlanOffer } from '../hooks/usePlanOffer';
import type { QuestionnaireId } from '../types';

/**
 * The Plan tab for a patient who isn't a member (spec 43, "What an optimization plan adds"): the
 * questionnaires up front while any is open, any past plans, then what the membership adds. The
 * bottom button starts the next open questionnaire, or reads "See what we found" once both are done.
 */
export default function PlanScreen({ navigation }: AppScreenProps<'Plan'>) {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const { loading, failed, questionnaires, pastPlans, questionsOpen, next, problem, retry, refresh } = usePlanOffer();
  const refreshControl = usePullToRefresh(refresh);

  // TODO: open the flourishing and sleep questions, and Nine opportunities, once they exist.
  const start = (_id: QuestionnaireId) => {};
  const seeWhatWeFound = () => {};

  const cta = next
    ? `${next.answered > 0 ? 'Continue' : 'Start'} the ${next.id} questions`
    : 'See what we found';

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.headerInner}>
          <Pressable
            onPress={() => navigation.navigate('Home')}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Back"
            style={({ pressed }) => pressed && styles.pressed}>
            <IconBack size={24} color={Colors.detail} />
          </Pressable>
          <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
            What an optimization plan adds
          </Text>
        </View>
      </View>

      <View style={styles.fill}>
        <PageGround />
        <ScrollView
          contentContainerStyle={styles.body}
          showsVerticalScrollIndicator={false}
          refreshControl={refreshControl}>
          {loading ? (
            <PageMessage>Loading…</PageMessage>
          ) : failed ? (
            <LoadProblem problem={problem} fallback="We couldn’t load your plan." onRetry={retry} />
          ) : (
            <>
              {questionsOpen ? (
                <View style={styles.group}>
                  <Text style={Type.sectionLabel} accessibilityRole="header">
                    First, answer these
                  </Text>
                  <Text style={styles.lead}>Your sleep and wellbeing shape what we find.</Text>
                  <RowCard>
                    {questionnaires.map((q) => (
                      <QuestionRow key={q.id} questionnaire={q} onStart={() => start(q.id)} />
                    ))}
                  </RowCard>
                </View>
              ) : null}

              {pastPlans.length > 0 ? (
                <View style={styles.group}>
                  <Text style={Type.sectionLabel} accessibilityRole="header">
                    Your past plans
                  </Text>
                  <RowCard>
                    {pastPlans.map((p) => (
                      <View key={p.version} style={styles.pastRow}>
                        <Text style={Type.title}>{`Version ${p.version}`}</Text>
                        <Text style={Type.label}>{`Started ${p.started}. Kept.`}</Text>
                      </View>
                    ))}
                  </RowCard>
                </View>
              ) : null}

              <View style={styles.list}>
                {PLAN_BENEFITS.map((b) => (
                  <BenefitCard key={b.id} benefit={b} />
                ))}
              </View>
            </>
          )}
        </ScrollView>
      </View>

      {/* The button sits on a solid strip over the tab bar, which floats on top of it. */}
      {loading || failed ? null : (
        <View style={[styles.footer, { paddingBottom: clearance }]}>
          <View style={styles.footerInner}>
            <Button title={cta} onPress={next ? () => start(next.id) : seeWhatWeFound} />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  fill: { flex: 1 },
  pressed: { opacity: 0.6 },
  header: {
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.rule,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  headerInner: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: 18,
    lineHeight: 26,
    color: Colors.content,
  },
  // The signed-in page gutter (16); the column stays 420 wide on a large screen.
  body: {
    width: '100%',
    maxWidth: 420 + 32,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
    gap: 20,
  },
  group: { gap: 8 },
  lead: { ...Type.label, lineHeight: 17 },
  pastRow: { gap: 2, paddingVertical: 12 },
  // The benefit cards sit 8 apart, as in every list; the page's 20 is for between sections.
  list: { gap: 8 },
  footer: { backgroundColor: Colors.page, paddingHorizontal: 16, paddingTop: 12 },
  footerInner: { width: '100%', maxWidth: 420, alignSelf: 'center' },
});
