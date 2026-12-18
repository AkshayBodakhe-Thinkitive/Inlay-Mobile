import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import type { AppScreenProps } from '@/navigation/types';
import Appear from '@/shared/components/Appear/Appear';
import LoadProblem from '@/shared/components/LoadProblem/LoadProblem';
import { useTabBarClearance } from '@/shared/components/GlassTabBar/GlassTabBar';
import PageGround from '@/shared/components/PageGround/PageGround';
import RowCard from '@/shared/components/RowCard/RowCard';
import Section from '@/shared/components/Section/Section';
import { Colors } from '@/shared/constants/colors';
import { greetingName, patientInitials, usePatientDetails } from '@/shared/hooks/usePatient';
import { usePullToRefresh } from '@/shared/hooks/usePullToRefresh';

import BiologicalAgeCard from '../components/BiologicalAgeCard/BiologicalAgeCard';
import HeroBanner, { SparkleGlyph } from '../components/HeroBanner/HeroBanner';
import HomeHeader from '../components/HomeHeader/HomeHeader';
import RecordRow from '../components/RecordRow/RecordRow';
import TrendGrid from '../components/TrendGrid/TrendGrid';
import UpgradeBanner from '../components/UpgradeBanner/UpgradeBanner';
import { useUnreadNotifications } from '@/features/notifications/hooks/useNotifications';
import { usePatientPhoto, usePrefetchProfile } from '@/features/profile/hooks/useProfile';

import { useDoctor } from '@/features/record/hooks/usePractice';

import { useHome } from '../hooks/useHome';

/** Tiles shown before "See all". */
const TREND_TILES = 4;

/** A section rises into place, each a little after the one above (the first five are staggered). */
const rise = (at: number) => Math.min(at, 5) * 40;

export default function HomeScreen({ navigation }: AppScreenProps<'Home'>) {
  const { data, failed, problem, retry, refresh } = useHome();
  const refreshControl = usePullToRefresh(refresh);
  // Profile's data loads here, so Profile opens without loading.
  usePrefetchProfile();
  const { data: patient } = usePatientDetails();
  const unread = useUnreadNotifications();
  const photoUrl = usePatientPhoto();
  const clearance = useTabBarClearance();
  const [allTrends, setAllTrends] = useState(false);
  const doctor = useDoctor();

  // TODO: wire these once their screens exist: the biological age
  // drivers sheet, a visit, an appointment, a to-do, and the assistant.
  const openToDo = () => navigation.navigate('ToDo');
  const openPlan = () => navigation.navigate('Plan');
  const openMedicines = () => navigation.navigate('Medications');

  return (
    <View style={styles.screen}>
      {/* Dark icons on the white header. */}
      <StatusBar style="dark" />
      <HomeHeader
        name={greetingName(patient)}
        initials={patientInitials(patient)}
        photoUrl={photoUrl}
        unread={unread}
        onProfile={() => navigation.navigate('Profile')}
        onNotifications={() => navigation.navigate('Notifications')}
      />
      <View style={styles.fill}>
        <PageGround />
        <ScrollView
          contentContainerStyle={[styles.body, { paddingBottom: clearance + 32 }]}
          showsVerticalScrollIndicator={false}
          refreshControl={refreshControl}>
          {failed && !data ? (
            <LoadProblem problem={problem} fallback="We couldn’t load your record." onRetry={retry} />
          ) : null}
          {data ? (
            <>
              <Appear delay={rise(0)} lift={8}>
                <BiologicalAgeCard {...data.biologicalAge} />
              </Appear>

              {data.trends.length > 0 ? (
                <Appear delay={rise(1)} lift={8}>
                  <Section
                    title="Your trends"
                    link={
                      data.trends.length > TREND_TILES
                        ? {
                            label: allTrends ? 'Show less' : `See all ${data.trends.length}`,
                            onPress: () => setAllTrends((v) => !v),
                          }
                        : undefined
                    }>
                    <TrendGrid
                      trends={allTrends ? data.trends : data.trends.slice(0, TREND_TILES)}
                      onOpen={(t) => navigation.navigate('Biomarker', { id: t.id })}
                    />
                  </Section>
                </Appear>
              ) : null}

              <Appear delay={rise(2)} lift={8}>
                <UpgradeBanner
                  title="A healthier you is possible"
                  line="We can turn your insights into a personalized plan to help you improve."
                  onPress={openPlan}
                />
              </Appear>

              {data.upcoming.length > 0 ? (
                <Appear delay={rise(3)} lift={8}>
                  <Section title="Upcoming" link={{ label: 'See all', onPress: openToDo }}>
                    <RowCard>
                      {data.upcoming.slice(0, 1).map((row) => (
                        <RecordRow key={row.id} row={row} onPress={() => {}} />
                      ))}
                    </RowCard>
                  </Section>
                </Appear>
              ) : null}

              {data.newInRecord.rows.length > 0 ? (
                <Appear delay={rise(4)} lift={8}>
                  <Section title="New in your record">
                    <RowCard footnote={data.newInRecord.note ?? `Now in your record. ${doctor} can see it.`}>
                      {data.newInRecord.rows.slice(0, 2).map((row) => {
                        const opens = row.opens;
                        return (
                          <RecordRow
                            key={row.id}
                            row={row}
                            chevron={!!opens}
                            onPress={opens ? () => navigation.navigate('RecordItem', opens) : () => {}}
                          />
                        );
                      })}
                    </RowCard>
                  </Section>
                </Appear>
              ) : null}

              {data.medicines.rows.length > 0 ? (
                <Appear delay={rise(5)} lift={8}>
                  <Section title="Your medicines" link={{ label: 'See all', onPress: openMedicines }}>
                    <RowCard footnote={data.medicines.supplements}>
                      {data.medicines.rows.slice(0, 1).map((row) => (
                        <RecordRow key={row.id} row={row} chevron={false} onPress={openMedicines} />
                      ))}
                    </RowCard>
                  </Section>
                </Appear>
              ) : null}

              {data.todo.length > 0 ? (
                <Appear delay={rise(6)} lift={8}>
                  <Section title="To do" link={{ label: 'See all', onPress: openToDo }}>
                    <RowCard>
                      {data.todo.slice(0, 3).map((row) => (
                        <RecordRow key={row.id} row={row} onPress={() => {}} />
                      ))}
                    </RowCard>
                  </Section>
                </Appear>
              ) : null}

              <Appear delay={rise(7)} lift={8}>
                <HeroBanner
                  icon={<SparkleGlyph />}
                  title="Ask about your results"
                  line={`${Math.round(data.aiCreditUsed * 100)}% of this week’s AI credit used`}
                  onPress={() => {}}
                />
              </Appear>
            </>
          ) : null}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  fill: { flex: 1 },
  // The signed-in page gutter (16); the column stays 420 wide on a large screen.
  body: {
    width: '100%',
    maxWidth: 420 + 32,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 20,
  },
});
